import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import type { GameView } from '@tomteland/shared'
import { createServer } from './server.js'

// Testgräns (#994): servern över Socket.IO. En tittare ser TV:ns vy och kan inte göra något annat.
const clients: Socket[] = []
let server: ReturnType<typeof createServer>

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
})

const once = (socket: Socket, event: string) => new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
const seen = (socket: Socket, check: (game: GameView) => boolean) => new Promise<GameView>(resolve => {
  const listen = (game: GameView) => {
    if (!check(game)) return
    socket.off('game', listen)
    resolve(game)
  }
  socket.on('game', listen)
})
const quiet = () => new Promise(resolve => setTimeout(resolve, 200))

function connect(token = randomUUID()) {
  const { port } = server.http.address() as AddressInfo
  const socket = io('http://127.0.0.1:' + port, { auth: { token }, reconnection: false })
  clients.push(socket)
  return socket
}

async function room(players = 2) {
  server = createServer(':memory:')
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const tv = connect()
  const [id] = await once(tv.emit('create'), 'room') as [string]
  const phones: Socket[] = []
  for (let i = 0; i < players; i++) {
    const phone = connect()
    phones.push(phone)
    await new Promise(resolve => phone.once('private', resolve).emit('join', id).emit('level', 'adult'))
  }
  return { tv, id, phones }
}

async function watch(id: string) {
  const viewer = connect()
  const game = once(viewer, 'game')
  const state = once(viewer, 'state')
  const roster = once(viewer, 'roster')
  viewer.emit('watch', id)
  return { viewer, game: (await game)[0] as GameView, state: (await state)[0] as { players: number }, roster: (await roster)[0] as unknown[] }
}

it('en tittare får TV:ns vy, räknas inte som spelare och kopplar inte ner TV:n', async () => {
  const { tv, id } = await room(2)
  let dropped = false
  tv.on('disconnect', () => { dropped = true })
  const first = await watch(id)
  const second = await watch(id)
  expect(first.game).toMatchObject({ phase: 'lobby' })
  expect(first.game.me).toBeUndefined()
  expect(first.state.players).toBe(2)
  expect(second.roster).toHaveLength(2)
  await quiet()
  expect(dropped).toBe(false)
})

it('tittaren följer spelet live och får aldrig rumsägarens nyckel', async () => {
  const { tv, id } = await room()
  const { viewer } = await watch(id)
  const received: string[] = []
  viewer.onAny((_, ...args) => received.push(JSON.stringify(args)))
  const intro = seen(viewer, game => game.phase === 'intro')
  tv.emit('start')
  await intro
  expect(received.join()).not.toContain((tv.auth as { token: string }).token)
})

it.each([
  ['start', []], ['create', []], ['end', []], ['host', ['restart']], ['pick', ['julcharader']], ['narrated', ['berattare-intro']],
  ['ring', []], ['done', []], ['next', []], ['level', ['adult']], ['playerName', ['Robin']], ['join', ['ID']], ['joinCode', ['AAAAAAAAAA']], ['devJump', ['letters']]
] as [string, unknown[]][])('tittarens %s nekas och ändrar ingenting', async (command, args) => {
  const { tv, id, phones } = await room()
  const { viewer } = await watch(id)
  let changed = 0
  for (const socket of [tv, ...phones]) socket.on('game', () => { changed++ }).on('state', () => { changed++ })
  let dropped = false
  tv.on('disconnect', () => { dropped = true })
  viewer.emit(command, ...args.map(arg => arg === 'ID' ? id : arg))
  await quiet()
  expect(changed).toBe(0)
  expect(dropped).toBe(false)
  expect(viewer.connected).toBe(true)
})

it('en tittare till ett rum som inte finns får veta det och skapar inget rum', async () => {
  await room(0)
  const viewer = connect()
  const missing = once(viewer, 'missingRoom')
  viewer.emit('watch', randomUUID())
  await missing
})

it('tittaren får veta när spelet avslutas', async () => {
  const { tv, id } = await room()
  const { viewer } = await watch(id)
  const ended = once(viewer, 'ended')
  tv.emit('end')
  await ended
})
