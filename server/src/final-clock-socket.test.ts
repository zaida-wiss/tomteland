import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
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

async function finalRoom() {
  server = createServer(':memory:', () => now, { devTools: true })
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
