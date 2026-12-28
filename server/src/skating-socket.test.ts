import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import type { GameView } from '@tomteland/shared'
import { createServer } from './server.js'
import { FIRST_COUNTDOWN } from './skating.js'

// Testgräns (#1016): servern över Socket.IO. Rörelser från mobilen syns på TV:n, och ingen annan får skicka dem.
const clients: Socket[] = []
let server: ReturnType<typeof createServer>

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
})

const once = (socket: Socket, event: string) => new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
const view = (socket: Socket, wanted: (game: GameView) => boolean) => new Promise<GameView>(resolve => {
  const listen = (game: GameView) => { if (wanted(game)) { socket.off('game', listen); resolve(game) } }
  socket.on('game', listen)
})

it('mobilens rörelser flyttar den egna nissen på TV:n', async () => {
  let time = Date.now()
  server = createServer(':memory:', () => time)
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const { port } = server.http.address() as AddressInfo
  const connect = () => {
    const socket = io('http://127.0.0.1:' + port, { auth: { token: randomUUID() }, reconnection: false })
    clients.push(socket)
    return socket
  }
  const tv = connect()
  const [id] = await once(tv.emit('create'), 'room') as [string]
  const phones = [connect(), connect()]
  for (const phone of phones) await once(phone.emit('join', id).emit('level', 'adult'), 'roster')
  const menu = view(tv, game => !!game.menu)
  tv.emit('start', undefined, 'mini')
  await menu
  const prepared = view(phones[0]!, game => !!game.preparation)
  tv.emit('pick', 'skridskor')
  const { phase } = await prepared
  // #1075: efter förberedelsen ställer åkarna upp sig och trycker Redo inför heatet.
  const lining = view(tv, game => game.preparation?.round === 1)
  for (const phone of phones) phone.emit('ready', phase)
  await lining
  const countdown = view(tv, game => !!game.skating && !game.preparation)
  for (const phone of phones) phone.emit('ready', phase)
  await countdown
  const racing = view(tv, game => game.skating?.stage === 'racing')
  time += FIRST_COUNTDOWN
  await racing
  const moved = view(tv, game => game.skating!.racers[0]!.pos === 1)
  // TV:n kan inte åka, och skräp kopplar inte ner någon.
  tv.emit('skate', 'push')
  phones[0]!.emit('skate', 'flyg' as 'push')
  phones[0]!.emit('skate', 'push')
  expect((await moved).skating!.racers).toMatchObject([{ seat: 1, pos: 1, act: { move: 'push' } }, { seat: 2, pos: 0 }])
})
