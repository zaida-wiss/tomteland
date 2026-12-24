import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import type { GameView } from '@tomteland/shared'
import { createServer } from './server.js'

// Testgräns (#547): servern över Socket.IO. Flyttar, hoppa över, återanslutning och nätavbrott.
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

async function room() {
  server = createServer(':memory:', Date.now, { devTools: true })
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const { port } = server.http.address() as AddressInfo
  const connect = (token = randomUUID()) => {
    const socket = io('http://127.0.0.1:' + port, { auth: { token }, reconnection: false })
    clients.push(socket)
    return socket
  }
  const tv = connect()
  const [id] = await once(tv.emit('create'), 'room') as [string]
  const tokens = [randomUUID(), randomUUID()]
  const phones = tokens.map(token => connect(token))
  for (const phone of phones) await once(phone.emit('join', id).emit('level', 'adult'), 'roster')
  const started = view(phones[0], game => !!game.letters?.me)
  tv.emit('devJump', 'letters')
  return { tv, phones, tokens, id, connect, first: await started }
}

it('flyttar en bokstav, hoppar över ett ord och har kvar ordningen efter återanslutning', async () => {
  const { phones, tokens, id, connect, first } = await room()
  const tiles = first.letters!.me!.tiles
  const moved = view(phones[0], game => game.letters!.me!.tiles.join('') !== tiles.join(''))
  phones[0].emit('lettersMove', 0, tiles.findIndex(tile => tile !== tiles[0]), tiles.join(''))
  await moved
  const skipped = view(phones[0], game => game.letters!.me!.tiles.length > 0)
  phones[0].emit('lettersSkip')
  const current = (await skipped).letters!.me!
  // Skräp från en klient kopplar inte ner någon.
  phones[0].emit('lettersMove', -1, 99, '')
  phones[0].emit('visibility', true)
  await new Promise(resolve => phones[0].emit('visibility', true, resolve))
  phones[0].close()
  const again = connect(tokens[0])
  const rejoined = view(again, game => !!game.letters?.me)
  again.emit('join', id)
  const back = await rejoined
  expect(back.letters!.me).toEqual(current)
  expect(back.paused).toBe(false)
})

it('pausar när en mobil tappar nätet', async () => {
  const { tv, phones } = await room()
  const paused = view(tv, game => game.paused)
  phones[1].close()
  expect((await paused).letters!.finished).toBe(false)
})
