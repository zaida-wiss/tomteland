import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import type { GameView } from '@tomteland/shared'
import { createServer } from './server.js'
import { localStore, type Store } from './store.js'

// Testgräns (#529): servern med styrd klocka, TV och mobiler över Socket.IO. Fotot är påhittade tecken.
const PHOTO = 'data:image/jpeg;base64,/9j/4AAQSkZJRg=='
const clients: Socket[] = []
let server: ReturnType<typeof createServer>
let now = 1_000_000

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
})

const once = (socket: Socket, event: string) => new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
const stage = (socket: Socket, wanted: string) => new Promise<GameView>(resolve => {
  const listen = (game: GameView) => {
    if (game.reaction?.stage !== wanted) return
    socket.off('game', listen)
    resolve(game)
  }
  socket.on('game', listen)
})
const fetchPhotos = (socket: Socket) => socket.timeout(2000).emitWithAck('reactionPhotos') as Promise<unknown[]>
const sendPhoto = (socket: Socket, photo: string) => socket.timeout(2000).emitWithAck('reactionPhoto', photo) as Promise<boolean>

function connect() {
  const { port } = server.http.address() as AddressInfo
  const socket = io('http://127.0.0.1:' + port, { auth: { token: randomUUID() }, reconnection: false })
  clients.push(socket)
  return socket
}

async function game(saved: string[]) {
  const store = localStore(':memory:')
  const spy: Store = { ...store, save: session => { saved.push(JSON.stringify(session)); return store.save(session) } }
  server = createServer(spy, () => now, { devTools: true })
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const tv = connect()
  const [id] = await once(tv.emit('create'), 'room')
  const phones = [connect(), connect()]
  for (const phone of phones) await once(phone.emit('join', id).emit('level', 'adult'), 'roster')
  const countdown = stage(tv, 'countdown')
  tv.emit('devJump', 'reaction')
  await countdown
  const photos = Promise.all([tv, ...phones].map(socket => stage(socket, 'photos')))
  now += 10000
  await photos
  return { tv, first: phones[0]!, second: phones[1]! }
}

it('bara TV:n i samma spel får fotona, bara under frasen, och de sparas aldrig', async () => {
  const saved: string[] = []
  const { tv, first, second } = await game(saved)
  const otherTv = connect()
  await once(otherTv.emit('create'), 'room')

  expect(await sendPhoto(first, 'data:text/html;base64,PGgxPg==')).toBe(false)
  expect(await sendPhoto(tv, PHOTO)).toBe(false)
  expect(await sendPhoto(first, PHOTO)).toBe(true)
  expect(await sendPhoto(first, PHOTO)).toBe(false)

  const showing = stage(tv, 'showing')
  now += 40000
  await showing
  expect(await sendPhoto(second, PHOTO)).toBe(false)
  expect(await fetchPhotos(tv)).toEqual([{ seat: 1, photo: PHOTO }])
  expect(await fetchPhotos(first)).toEqual([])
  expect(await fetchPhotos(second)).toEqual([])
  expect(await fetchPhotos(otherTv)).toEqual([])

  // Bara ett foto: ingen röstning (#530), nästa fras börjar och fotot är borta.
  const next = stage(tv, 'countdown')
  now += 5000
  await next
  expect(await fetchPhotos(tv)).toEqual([])
  expect(saved.join('')).not.toContain('base64')
})

it('raderar fotot direkt när TV:n hoppar över minispelet', async () => {
  const { tv, first } = await game([])
  expect(await sendPhoto(first, PHOTO)).toBe(true)
  expect(await fetchPhotos(tv)).toHaveLength(1)
  const done = stage(tv, 'done')
  tv.emit('host', 'skip')
  await done
  expect(await fetchPhotos(tv)).toEqual([])
})

const voteOpen = async () => {
  const { tv, first, second } = await game([])
  expect(await sendPhoto(first, PHOTO)).toBe(true)
  // Alla har skickat: bilderna visas direkt, utan att klockan har gått (#1408).
  const showing = stage(tv, 'showing')
  expect(await sendPhoto(second, PHOTO)).toBe(true)
  await showing
  const voting = stage(first, 'voting')
  now += 5000
  return { tv, first, second, view: await voting }
}

it('röstningen går via mobilen, och TV:n har fotona tills alla har röstat', async () => {
  const { tv, first, second, view } = await voteOpen()
  expect(view.reaction!.me).toEqual({ sent: true, voted: false, candidates: [2] })
  expect(JSON.stringify(view.reaction)).not.toContain('base64')
  expect(await fetchPhotos(tv)).toHaveLength(2)
  // Man kan inte rösta på sig själv.
  first.emit('reactionvote', 1)
  first.emit('reactionvote', 2)
  const next = stage(tv, 'countdown')
  second.emit('reactionvote', 1)
  await next
  expect(await fetchPhotos(tv)).toEqual([])
})

it('röstningen väntar inte på en mobil som kopplar från', async () => {
  const { tv, first, second } = await voteOpen()
  const next = stage(tv, 'countdown')
  first.emit('reactionvote', 2)
  second.close()
  await next
})

it('bilderna väntar inte på en mobil som kopplar från (#1408)', async () => {
  const { tv, first, second } = await game([])
  expect(await sendPhoto(first, PHOTO)).toBe(true)
  const showing = stage(tv, 'showing')
  second.close()
  await showing
  expect(await fetchPhotos(tv)).toHaveLength(1)
})
