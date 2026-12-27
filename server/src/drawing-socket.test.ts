import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import type { GameView } from '@tomteland/shared'
import { createServer } from './server.js'

// Rita-gissa (#503) över socket: ofarliga tryck kastar ingen ur spelet, och en telefon kan inte starta en tur själv.
const clients: Socket[] = []
let server: ReturnType<typeof createServer>

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
})

const once = (socket: Socket, event: string) => new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
const seen = (socket: Socket, check: (game: GameView) => boolean) => new Promise<GameView>(resolve => {
  socket.on('game', (game: GameView) => { if (check(game)) resolve(game) })
})

async function room(place: 'intro' | 'drawing') {
  server = createServer(':memory:', Date.now, { devTools: true })
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const { port } = server.http.address() as AddressInfo
  const connect = () => {
    const socket = io('http://127.0.0.1:' + port, { auth: { token: randomUUID() }, reconnection: false, forceNew: true })
    clients.push(socket)
    return socket
  }
  const tv = connect()
  const [id] = await once(tv.emit('create'), 'room')
  const phones = [connect(), connect()]
  for (const phone of phones) await once(phone.emit('join', id).emit('level', 'adult'), 'roster')
  const there = seen(tv, game => place === 'drawing' ? !!game.drawing : game.phase === 'intro')
  const drawer = seen(phones[0]!, game => place === 'drawing' ? !!game.drawing?.drawer : game.phase === 'intro')
  tv.emit('devJump', place)
  await Promise.all([there, drawer])
  return { tv, phone: phones[0]! }
}

it('ett för tidigt streck och ett dubbeltryck på Jag är redo avvisas tyst', async () => {
  const { phone } = await room('drawing')
  let rejected = 0
  phone.on('rejected', () => rejected++)
  const reading = seen(phone, game => game.drawing?.stage === 'reading')
  phone.emit('stroke', { points: [[0.1, 0.1]], color: 'svart', width: 7 })
  phone.emit('drawready')
  await reading
  phone.emit('drawready')
  const paused = seen(phone, game => game.paused)
  phone.emit('pause')
  await paused
  expect(rejected).toBe(0)
})

it('en telefon kan inte starta en tur själv', async () => {
  const { tv, phone } = await room('intro')
  const paused = seen(tv, game => game.paused)
  // Ett kommando som inte finns i klienten: en ändrad klient försöker ändå.
  ;(phone as Socket).emit('drawstart')
  tv.emit('host', 'pause')
  expect((await paused).drawing).toBeUndefined()
})

// #732: det pågående strecket går direkt till TV:n, utan att sparas, med samma gränser som ett färdigt streck.
it('TV:n får det pågående strecket innan fingret lyfts, men inget från andra eller över gränsen', async () => {
  const { tv, phone } = await room('drawing')
  const live: { points: unknown[] }[] = []
  ;(tv as Socket).on('strokeLive', stroke => live.push(stroke))
  const line = { points: [[0.1, 0.1], [0.2, 0.2]], color: 'svart', width: 7 }
  const reading = seen(phone, game => game.drawing?.stage === 'reading')
  const drawing = seen(phone, game => game.drawing?.stage === 'drawing')
  // För tidigt: ingen klocka går än.
  phone.emit('strokeLive', line)
  phone.emit('drawready')
  await reading
  await drawing
  ;(clients[2] as Socket).emit('strokeLive', line)
  phone.emit('strokeLive', { ...line, points: Array.from({ length: 501 }, () => [0.5, 0.5]) })
  const arrived = once(tv, 'strokeLive')
  phone.emit('strokeLive', line)
  await arrived
  expect(live).toEqual([line])
  // Inget sparades: teckningen är tom tills strecket är klart.
  const done = seen(tv, game => !!game.drawing?.strokes.length)
  phone.emit('stroke', line)
  expect((await done).drawing!.strokes).toEqual([line])
}, 20000)

// #733: servern märker själv att ritaren tappar anslutningen.
it('TV:n får veta att spelet väntar på ritaren', async () => {
  const { tv, phone } = await room('drawing')
  const reading = seen(phone, game => game.drawing?.stage === 'reading')
  phone.emit('drawready')
  await reading
  const away = seen(tv, game => !!game.drawing?.away)
  phone.close()
  expect((await away).drawing!.stage).toBe('reading')
})
