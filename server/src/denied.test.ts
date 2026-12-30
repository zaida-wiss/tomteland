import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import type { GameView } from '@tomteland/shared'
import { createServer } from './server.js'

// Testgräns (#894): servern, TV och mobiler över Socket.IO. Ett nekat spelkommando skickar om vyn.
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
const answer = (socket: Socket) => Promise.race([once(socket, 'game').then(() => 'vyn'), once(socket, 'rejected').then(() => 'rejected')])

function connect() {
  const { port } = server.http.address() as AddressInfo
  const socket = io('http://127.0.0.1:' + port, { auth: { token: randomUUID() }, reconnection: false })
  clients.push(socket)
  return socket
}

async function started() {
  server = createServer(':memory:')
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const tv = connect()
  const [id] = await once(tv.emit('create'), 'room')
  const phones = [connect(), connect(), connect()]
  for (const phone of phones) await new Promise(resolve => phone.once('private', resolve).emit('join', id).emit('level', 'adult'))
  const intro = phones.map(phone => seen(phone, game => game.phase === 'intro'))
  tv.emit('start')
  await Promise.all(intro)
  return { tv, phones }
}

it.each([
  ['accuse', [2]], ['raise', [10]], ['next', []], ['redo', []], ['bid', ['point', 10]], ['pass', []]
] as [string, unknown[]][])('ett nekat %s skickar om vyn och kastar inte ut spelaren', async (command, args) => {
  const { phones } = await started()
  const reply = answer(phones[0])
  phones[0].emit(command, ...args)
  expect(await reply).toBe('vyn')
})

it('ett dubbeltryck på done skickar om vyn', async () => {
  const { phones } = await started()
  const done = seen(phones[0], game => !!game.me?.done)
  phones[0].emit('done')
  await done
  const reply = answer(phones[0])
  phones[0].emit('done')
  expect(await reply).toBe('vyn')
})

it('den som pekar ut en borttagen nisse får vyn igen, och får veta att nissen är borta', async () => {
  const { tv, phones } = await started()
  const waiting = seen(phones[0], game => !!game.accuse)
  tv.emit('host', 'introdone')
  tv.emit('host', 'skip')
  tv.emit('host', 'skip')
  tv.emit('host', 'skip')
  // Auktionen (#1219) hoppas också över.
  tv.emit('host', 'skip')
  await seen(phones[0], game => !!game.preparation)
  // Anklagelser går i fönstret efter minispelet: alla är redo och minispelet hoppas över.
  for (const phone of phones) phone.emit('ready', 'round-2')
  await seen(tv, game => game.minigame?.finished === false)
  tv.emit('host', 'skip')
  await seen(tv, game => game.summary === 'outcome')
  tv.emit('host', 'skip')
  await seen(tv, game => game.summary === 'scores')
  tv.emit('host', 'skip')
  await waiting
  const removed = seen(phones[0], game => game.players === 2)
  tv.emit('host', 'remove', 2)
  expect((await removed).accuse).toMatchObject({ gone: [2] })
  const reply = answer(phones[0])
  phones[0].emit('accuse', 2)
  expect(await reply).toBe('vyn')
})
