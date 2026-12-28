import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import type { GameView } from '@tomteland/shared'
import { createServer } from './server.js'

const clients: Socket[] = []
let server: ReturnType<typeof createServer>

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
})

const once = (socket: Socket, event: string) => new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
const phaseOf = (socket: Socket, phase: string) => new Promise<void>(resolve => {
  socket.on('game', (game: GameView) => { if (game.phase === phase) resolve() })
})

async function room(devTools: boolean) {
  server = createServer(':memory:', Date.now, { devTools })
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const { port } = server.http.address() as AddressInfo
  const connect = () => {
    const socket = io('http://127.0.0.1:' + port, { auth: { token: randomUUID() }, reconnection: false })
    clients.push(socket)
    return socket
  }
  const tv = connect()
  const [id] = await once(tv.emit('create'), 'room')
  const phones = [connect(), connect()]
  for (const phone of phones) await once(phone.emit('join', id).emit('level', 'adult'), 'roster')
  return { tv, phones, id: id as string }
}

it('flyttar TV:n och båda mobilerna tillsammans', async () => {
  const { tv, phones } = await room(true)
  const all = Promise.all([tv, ...phones].map(socket => phaseOf(socket, 'final')))
  tv.emit('devJump', 'final')
  await all
})

it('stannar vid steget som TV:n ber om (#734)', async () => {
  const { tv } = await room(true)
  const waiting = new Promise<void>(resolve => tv.on('game', (game: GameView) => { if (game.phase === 'round-2' && game.wait?.after) resolve() }))
  tv.emit('devJump', 'round-2', 'wait')
  await waiting
})

it('gör ingenting när utvecklingsläget är avstängt', async () => {
  const { tv } = await room(false)
  let moved = false
  tv.on('game', (game: GameView) => { if (game.phase !== 'lobby') moved = true })
  tv.emit('devJump', 'final')
  await new Promise(resolve => setTimeout(resolve, 200))
  expect(moved).toBe(false)
})

it('lyder bara TV:n', async () => {
  const { phones } = await room(true)
  let moved = false
  phones[0].on('game', (game: GameView) => { if (game.phase !== 'lobby') moved = true })
  phones[0].emit('devJump', 'final')
  await new Promise(resolve => setTimeout(resolve, 200))
  expect(moved).toBe(false)
})

// #843: utvecklingsvyn visar spelordningen som platshållare. Spelare och TV i ett riktigt spel får aldrig se den.
const orderOf = (socket: Socket) => Promise.race([
  new Promise<string[]>(resolve => socket.emit('devOrder', resolve)),
  new Promise<'inget svar'>(resolve => setTimeout(() => resolve('inget svar'), 200))
])

it('ger TV:n spelordningen för plats 2–10, men bara i utvecklingsläget och aldrig en mobil', async () => {
  const { tv, phones } = await room(true)
  await expect(orderOf(tv)).resolves.toEqual([])
  const moved = phaseOf(tv, 'final')
  tv.emit('devJump', 'final')
  await moved
  const order = await orderOf(tv)
  expect(order).toHaveLength(9)
  expect(new Set(order).size).toBe(9)
  await expect(orderOf(phones[0])).resolves.toBe('inget svar')
})

it('svarar inte om spelordningen när utvecklingsläget är avstängt', async () => {
  const { tv } = await room(false)
  await expect(orderOf(tv)).resolves.toBe('inget svar')
})

// Lobbyn är ingen spelstart: en mobil som inte har valt nivå än ska få vara kvar.
it('kastar inte ut en mobil utan vald nivå vid hopp till lobbyn', async () => {
  const { tv, id } = await room(true)
  const late = io('http://127.0.0.1:' + (server.http.address() as AddressInfo).port, { auth: { token: randomUUID() }, reconnection: false })
  clients.push(late)
  await once(late.emit('join', id), 'private')
  let rejected = false
  late.on('rejected', () => { rejected = true })
  tv.emit('devJump', 'lobby')
  await new Promise(resolve => setTimeout(resolve, 200))
  expect(rejected).toBe(false)
})
