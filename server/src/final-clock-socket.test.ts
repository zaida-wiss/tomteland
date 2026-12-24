import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import type { GameView } from '@tomteland/shared'
import { createServer } from './server.js'

// #567: servern med styrd klocka. Finalens diskussion och betänketid går av sig själva, utan att någon trycker.
const MINUTE = 60000
const clients: Socket[] = []
let server: ReturnType<typeof createServer>
let now = 1_000_000

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
})

const once = (socket: Socket, event: string) => new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
const seen = (socket: Socket, check: (game: GameView) => boolean) => new Promise<GameView>(resolve => {
  socket.on('game', (game: GameView) => { if (check(game)) resolve(game) })
})

async function startServer(source = ':memory:') {
  server = createServer(source, () => now, { devTools: true })
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const { port } = server.http.address() as AddressInfo
  return (token: string = randomUUID()) => {
    const socket = io('http://127.0.0.1:' + port, { auth: { token }, reconnection: false, forceNew: true })
    clients.push(socket)
    return socket
  }
}

async function finalRoom(source?: string, token?: string) {
  const connect = await startServer(source)
  const tv = connect(token)
  const [id] = await once(tv.emit('create'), 'room')
  const phones = [connect(), connect()]
  for (const phone of phones) await once(phone.emit('join', id).emit('level', 'adult'), 'roster')
  const final = seen(tv, game => game.phase === 'final' && game.final?.clock?.stage === 'discussion')
  tv.emit('devJump', 'final')
  await final
  return { tv, phones }
}

it('betänketiden börjar själv när diskussionen är slut, och bedömningen sker när betänketiden är slut', async () => {
  const { tv } = await finalRoom()
  const thinking = seen(tv, game => game.final?.clock?.stage === 'thinking')
  now += 5 * MINUTE
  expect((await thinking).final?.clock).toEqual({ stage: 'thinking', remaining: 5 * MINUTE })

  const closed = seen(tv, game => game.final?.closed === true)
  now += 5 * MINUTE
  expect((await closed).final?.closed).toBe(true)
}, 20000)

it('paus fryser finalens klocka, och den fortsätter där den var', async () => {
  const { tv } = await finalRoom()
  now += MINUTE
  const frozen = seen(tv, game => game.paused === true && game.final?.clock?.remaining === 4 * MINUTE)
  tv.emit('host', 'pause')
  await frozen
  now += 3 * MINUTE
  const resumed = seen(tv, game => game.paused === false)
  tv.emit('host', 'resume')
  await resumed
  const later = seen(tv, game => game.final?.clock?.stage === 'thinking')
  now += 4 * MINUTE
  await later
}, 20000)

// #620: skippet bär med sig steget TV:n visade.
it('ett sent skip för diskussionen lämnar betänketiden ifred, och rätt steg går vidare', async () => {
  const { tv } = await finalRoom()
  const views: GameView[] = []
  tv.on('game', (game: GameView) => views.push(game))
  const thinking = seen(tv, game => game.final?.clock?.stage === 'thinking')
  tv.emit('host', 'skip', 'discussion')
  await thinking
  // Paus efteråt visar att servern har hanterat skippen före den.
  const paused = seen(tv, game => game.paused)
  tv.emit('host', 'skip', 'discussion')
  tv.emit('host', 'skip')
  tv.emit('host', 'pause')
  expect((await paused).final).toMatchObject({ closed: false, clock: { stage: 'thinking' } })
  expect(views.some(game => game.final?.closed)).toBe(false)

  const resumed = seen(tv, game => !game.paused)
  tv.emit('host', 'resume')
  await resumed
  const closed = seen(tv, game => game.final?.closed === true)
  tv.emit('host', 'skip', 'thinking')
  await closed
}, 20000)

it('ett skip utan steg eller med ett ogiltigt steg gör ingenting i finalen', async () => {
  const { tv } = await finalRoom()
  const paused = seen(tv, game => game.paused)
  for (const step of [undefined, null, 'thinking', 'fel', 1, {}, ['discussion']]) tv.emit('host', 'skip', step)
  tv.emit('host', 'pause')
  expect((await paused).final).toMatchObject({ closed: false, clock: { stage: 'discussion' } })
}, 20000)

it.each([
  { name: 'utan paus går den vidare medan servern är nere', paused: false, left: 3 * MINUTE },
  { name: 'under paus står den still', paused: true, left: 4 * MINUTE }
])('finalens klocka fortsätter rätt efter omstart av servern och återansluten TV: $name', async ({ paused, left }) => {
  const directory = mkdtempSync(join(tmpdir(), 'tomteland-final-'))
  try {
    const source = join(directory, 'sessions.sqlite')
    const token = randomUUID()
    const { tv } = await finalRoom(source, token)
    now += MINUTE
    if (paused) {
      const frozen = seen(tv, game => game.paused)
      tv.emit('host', 'pause')
      await frozen
    }
    for (const socket of clients.splice(0)) socket.close()
    await server.io.close()
    now += MINUTE

    const back = (await startServer(source))(token)
    const restored = seen(back, game => game.phase === 'final')
    back.emit('create')
    expect(await restored).toMatchObject({ paused, final: { clock: { stage: 'discussion', remaining: left } } })
    if (paused) {
      const resumed = seen(back, game => !game.paused)
      back.emit('host', 'resume')
      expect((await resumed).final?.clock).toEqual({ stage: 'discussion', remaining: left })
    }
    const thinking = seen(back, game => game.final?.clock?.stage === 'thinking')
    now += left
    expect((await thinking).final?.clock).toEqual({ stage: 'thinking', remaining: 5 * MINUTE })
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
}, 20000)
