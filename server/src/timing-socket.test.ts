import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import type { GameView } from '@tomteland/shared'
import { createServer } from './server.js'

// Testgräns (#514): servern med styrd klocka, TV och två mobiler över Socket.IO.
const clients: Socket[] = []
let server: ReturnType<typeof createServer>
let now = 1_000_000

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
})

const once = (socket: Socket, event: string) => new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
const seen = (socket: Socket, check: (timing: NonNullable<GameView['timing']>, game: GameView) => boolean) => new Promise<GameView>(resolve => {
  socket.on('game', (game: GameView) => { if (game.timing && check(game.timing, game)) resolve(game) })
})

function connect(token: string = randomUUID()) {
  const { port } = server.http.address() as AddressInfo
  const socket = io('http://127.0.0.1:' + port, { auth: { token }, reconnection: false })
  clients.push(socket)
  return socket
}

it('startar klockan själv, tål dubbeltryck och tappad mobil, och stoppar den sista efter sex minuter', async () => {
  server = createServer(':memory:', () => now, { devTools: true })
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const tv = connect()
  const [id] = await once(tv.emit('create'), 'room')
  const token = randomUUID()
  const first = connect()
  const second = connect(token)
  for (const phone of [first, second]) await once(phone.emit('join', id).emit('level', 'adult'), 'roster')

  const running = Promise.all([tv, first, second].map(socket => seen(socket, timing => timing.stage === 'running')))
  tv.emit('devJump', 'timing')
  await seen(tv, timing => timing.stage === 'countdown')
  now += 10000
  await running

  let rejected = false
  first.on('rejected', () => { rejected = true })
  const stopped = seen(tv, timing => timing.stopped.length === 1)
  now += 90000
  first.emit('stop')
  first.emit('stop')
  first.emit('pause')
  expect((await stopped).timing).toEqual({ stage: 'running', round: 1, rounds: 6, stopped: [1] })

  const gone = seen(tv, (_, game) => game.present === 1)
  second.close()
  expect(await gone).toMatchObject({ paused: false, timing: { stage: 'running', stopped: [1] } })
  const back = connect(token)
  const resumed = seen(back, () => true)
  back.emit('join', id).emit('level', 'adult')
  expect((await resumed).timing).toEqual({ stage: 'running', round: 1, rounds: 6, stopped: [1], me: { stopped: false } })

  const late = seen(back, timing => timing.stage === 'ready')
  now += 270000
  expect((await late).timing?.me).toEqual({ stopped: false, late: true })

  // Redo öppnar efter tio sekunder utan att något annat händer: mobilerna får en ny vy av servern (#1011).
  for (let round = 2; round <= 6; round++) {
    const open = Promise.all([first, back].map(phone => seen(phone, timing => !!timing.me?.redo)))
    now += 10000
    await open
    const counting = seen(tv, timing => timing.stage === 'countdown' && timing.round === round)
    first.emit('redo')
    back.emit('redo')
    await counting
    const going = seen(tv, timing => timing.stage === 'running' && timing.round === round)
    now += 10000
    await going
    const ended = seen(tv, timing => timing.stage === (round === 6 ? 'done' : 'ready'))
    now += 90000
    first.emit('stop')
    const one = seen(tv, timing => timing.stopped.length >= 1 || timing.stage !== 'running')
    await one
    now += 270000
    const view = await ended
    if (round === 6) expect(view.timing).toEqual({ stage: 'done', round: 6, rounds: 6, stopped: [1, 2], reveal: { step: 0, next: 5000, results: [{ seat: 1, time: 90000, place: 1, amount: 100, total: 180000, winner: true }, { seat: 2, time: 360000, place: 2, amount: 0, total: 1440000, late: true }] } })
  }
  expect(rejected).toBe(false)
})

it('ett dubbeltryck på ett uppdrag kastar inte ut spelaren', async () => {
  server = createServer(':memory:', () => now, { devTools: true })
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const tv = connect()
  const [id] = await once(tv.emit('create'), 'room')
  const first = connect()
  const second = connect()
  for (const phone of [first, second]) await once(phone.emit('join', id).emit('level', 'adult'), 'roster')
  const running = seen(first, timing => timing.stage === 'countdown')
  tv.emit('devJump', 'timing')
  await running

  let rejected = false
  first.on('rejected', () => { rejected = true })
  // Andra trycket träffar ett uppdrag som redan är startat: servern säger nej men behåller spelaren.
  const answer = once(first, 'game')
  first.emit('mission', 'm1')
  await answer
  expect(rejected).toBe(false)
})
