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

const clients: Socket[] = []
let server: ReturnType<typeof createServer>
let directory: string

async function start() {
  directory ??= mkdtempSync(join(tmpdir(), 'tomteland-game-'))
  server = createServer(join(directory, 'sessions.sqlite'))
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
}

function connect(token = randomUUID()) {
  const { port } = server.http.address() as AddressInfo
  const socket = io('http://127.0.0.1:' + port, { auth: { token }, reconnection: false })
  clients.push(socket)
  return socket
}

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
  rmSync(directory, { recursive: true })
})

function view(socket: Socket, match: (game: GameView) => boolean = () => true) {
  return new Promise<GameView>(resolve => {
    const listener = (game: GameView) => {
      if (!match(game)) return
      socket.off('game', listener)
      resolve(game)
    }
    socket.on('game', listener)
  })
}

function rejected(socket: Socket) {
  return new Promise(resolve => socket.once('rejected', resolve))
}

it('TV startar spelet och servern styr klarmarkering, övergång, paus och återstart', async () => {
  await start()
  const owner = randomUUID()
  const tokens = [randomUUID(), randomUUID(), randomUUID()]
  const tv = connect(owner)
  const lobby = view(tv)
  const [id] = await new Promise<string[]>(resolve => tv.once('room', (...a) => resolve(a)).emit('create'))
  expect(await lobby).toMatchObject({ phase: 'lobby' })
  const phones = tokens.map(token => connect(token))
  for (const phone of phones) await new Promise(resolve => phone.once('private', resolve).emit('join', id))

  const lobbyStart = rejected(phones[0])
  phones[0].emit('start')
  await lobbyStart
  const intro = view(phones[1], game => game.phase === 'intro')
  tv.emit('start')
  expect(await intro).toEqual({ phase: 'intro', paused: false, players: 3, done: 0, starters: 0, needed: 2,
    me: { done: false, started: false, left: false } })
  const late = connect()
  const full = rejected(late)
  late.emit('join', id)
  await full

  // A disconnected player is still required before the shared transition.
  phones[2].close()
  for (const phone of phones.slice(0, 2)) {
    const marked = view(phone, game => game.me?.done === true)
    phone.emit('done')
    await marked
  }
  const blocked = rejected(phones[0])
  phones[0].emit('next')
  await blocked

  await server.io.close()
  await start()
  const tvAgain = connect(owner)
  await new Promise(resolve => tvAgain.once('room', resolve).emit('create'))
  const returning = connect(tokens[2])
  const resumedView = view(returning)
  returning.emit('join', id)
  expect(await resumedView).toMatchObject({ phase: 'intro', done: 2, me: { done: false } })
  const round = view(tvAgain, game => game.phase === 'round-1')
  returning.emit('done')
  returning.emit('next')
  expect(await round).toMatchObject({ done: 0, paused: false })
  expect((await round).me).toBeUndefined()

  const paused = view(tvAgain, game => game.paused)
  returning.emit('pause')
  await paused
  const first = view(tvAgain, game => game.starters === 1)
  returning.emit('resume')
  await first
  const playing = view(tvAgain, game => !game.paused)
  const other = connect(tokens[0])
  other.emit('join', id)
  await view(other)
  other.emit('resume')
  expect(await playing).toMatchObject({ phase: 'round-1', starters: 0 })
})

it('en spelare som lämnar räknas inte längre och kan inte agera', async () => {
  await start()
  const tv = connect()
  const [id] = await new Promise<string[]>(resolve => tv.once('room', (...a) => resolve(a)).emit('create'))
  const phones = [connect(), connect(), connect()]
  for (const phone of phones) await new Promise(resolve => phone.once('private', resolve).emit('join', id))
  const intro = view(tv, game => game.phase === 'intro')
  tv.emit('start')
  await intro
  const left = view(phones[2], game => game.me?.left === true)
  phones[2].emit('leave')
  expect(await left).toMatchObject({ players: 2, needed: 2 })
  const ignored = rejected(phones[2])
  phones[2].emit('done')
  await ignored
  for (const phone of phones.slice(0, 2)) phone.emit('done')
  const round = view(tv, game => game.phase === 'round-1')
  await view(tv, game => game.done === 2)
  phones[0].emit('next')
  await round
})
