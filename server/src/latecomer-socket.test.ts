// #1317: den som skannar QR-koden under ett pågående spel väljer nisse, tar bild och skriver namn, och är sedan med.
import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, beforeEach, expect, it } from 'vitest'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { createServer } from './server.js'
import { localStore, type Store, type Session } from './store.js'

const photo = 'data:image/jpeg;base64,cGVsbGU='
let server: ReturnType<typeof createServer>
let store: Store
let saved: Session | undefined
const clients: Socket[] = []
type Seen = { photos: Record<number, string>, roster: ElfProfile[], game?: GameView, games: GameView[] }
const seen = new Map<Socket, Seen>()

let inner: Store
let owner: string

async function start() {
  server = createServer({ ...store, close: () => {} })
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
}

beforeEach(async () => {
  inner = localStore(':memory:')
  store = { ...inner, save: (session: Session) => { saved = session; return inner.save(session) } }
  await start()
})

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
  seen.clear()
  store.close()
})

function connect(token: string = randomUUID()) {
  const { port } = server.http.address() as AddressInfo
  const socket = io('http://127.0.0.1:' + port, { auth: { token }, reconnection: false })
  clients.push(socket)
  const state: Seen = { photos: {}, roster: [], games: [] }
  seen.set(socket, state)
  socket.on('photos', (changes: Record<string, string | null>) => {
    for (const [seat, value] of Object.entries(changes)) {
      if (value === null) delete state.photos[Number(seat)]
      else state.photos[Number(seat)] = value
    }
  })
  socket.on('roster', roster => { state.roster = roster })
  socket.on('game', game => { state.game = game; state.games.push(game) })
  return socket
}

const once = (socket: Socket, event: string) => new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
const answered = { timeout: 4000 }
const at = (socket: Socket) => seen.get(socket)!

async function running() {
  owner = randomUUID()
  const tv = connect(owner)
  const [id] = await once(tv.emit('create'), 'room') as [string]
  for (const name of ['Kim', 'Alex']) {
    const phone = connect()
    await once(phone.emit('join', id), 'private')
    phone.emit('playerName', name)
    phone.emit('level', 'adult')
  }
  await expect.poll(() => at(tv).roster.length, answered).toBe(2)
  tv.emit('start')
  await expect.poll(() => at(tv).game?.phase, answered).toBe('intro')
  return { tv, id }
}

it('den nya får inget från spelet förrän hen är med, och är sedan med som tredje nisse med namn och bild', async () => {
  const { tv, id } = await running()
  const late = connect()
  await once(late.emit('join', id), 'private')
  await expect.poll(() => at(late).game?.joining, answered).toBe('choose')
  // Bara det som behövs för att veta att man ska välja: inga namn på byborna, inga val, ingen berättelse.
  expect(Object.keys(at(late).game!).sort()).toEqual(['done', 'guessOpen', 'joining', 'needed', 'paused', 'phase', 'players', 'present', 'starters'])
  expect(at(late).roster).toHaveLength(1)
  expect(at(tv).roster).toHaveLength(2)

  late.emit('photo', photo)
  late.emit('playerName', 'Robin')
  late.emit('level', 'adult')
  await expect.poll(() => at(tv).roster.map(p => p.playerName), answered).toEqual(['Kim', 'Alex', 'Robin'])
  expect(at(tv).roster.map(p => p.seat)).toEqual([1, 2, 3])
  await expect.poll(() => at(late).game?.me, answered).toBeDefined()
  expect(at(late).game!.joining).toBeUndefined()
  await expect.poll(() => at(tv).photos[3], answered).toBe(photo)
  expect(at(late).game!.clues).toBeUndefined()
  expect(saved!.game!.players).toHaveLength(3)
  // Lösningen skickas aldrig som sådan.
  expect(JSON.stringify(at(late).games)).not.toContain('solution')
})

it('två som kommer in samtidigt får varsin plats', async () => {
  const { tv, id } = await running()
  const both = [connect(), connect()]
  for (const late of both) await once(late.emit('join', id), 'private')
  for (const late of both.reverse()) late.emit('level', 'adult')
  await expect.poll(() => at(tv).roster.map(p => p.seat).sort(), answered).toEqual([1, 2, 3, 4])
  expect(new Set(at(tv).roster.map(p => p.id)).size).toBe(4)
})

it('ett barn kommer aldrig in i ett mord', async () => {
  const { tv, id } = await running()
  // Ett sparat rum med mord, som bara kan finnas när alla är vuxna (#1133).
  const session = saved!
  await server.io.close()
  await inner.save({ ...session, version: session.version + 1, game: { ...session.game!, mystery: { ...session.game!.mystery!, event: 'murder' } } })
  await start()
  const screen = connect(owner)
  await once(screen.emit('create'), 'room')
  const late = connect()
  await once(late.emit('join', id), 'private')
  expect(await new Promise(resolve => late.emit('level', 'child', resolve))).toBe(false)
  expect(await new Promise(resolve => late.emit('level', 'adult', resolve))).toBe(true)
  await expect.poll(() => at(screen).roster.length, answered).toBe(3)
  void tv
})
