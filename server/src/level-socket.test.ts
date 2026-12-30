import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { ClientEvents, ElfProfile, GameView, ServerEvents } from '@tomteland/shared'
import { createServer } from './server.js'
import { newGame } from './engine.js'
import { localStore, type Session } from './store.js'
import { withoutLevels } from './profiles.js'

// #544: vuxen eller barn. Den som inte har valt är ansluten men räknas inte som spelare.
type Client = Socket<ServerEvents, ClientEvents>
const clients: Client[] = []
let server: ReturnType<typeof createServer>
let url: string

beforeEach(async () => {
  server = createServer(':memory:')
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  url = 'http://127.0.0.1:' + (server.http.address() as AddressInfo).port
})

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
})

function connect(token: string = randomUUID()) {
  const socket: Client = io(url, { auth: { token }, reconnection: false, forceNew: true })
  clients.push(socket)
  const seen = { roster: [] as ElfProfile[], players: -1, game: undefined as GameView | undefined, rejected: false }
  socket.on('roster', roster => { seen.roster = roster })
  socket.on('state', state => { seen.players = state.players })
  socket.on('game', game => { seen.game = game })
  socket.on('rejected', () => { seen.rejected = true })
  return { socket, token, seen }
}

async function room() {
  const tv = connect()
  const id = await new Promise<string>(resolve => { tv.socket.once('room', resolve); tv.socket.emit('create') })
  return { tv, id }
}

async function join(id: string, token?: string) {
  const phone = connect(token)
  const roster = new Promise<void>(resolve => phone.socket.once('roster', () => resolve()))
  phone.socket.emit('join', id)
  await roster
  expect(phone.seen.roster).toHaveLength(1)
  return phone
}

/** Byter servern mot en där det sparade spelet, med mysteriets facit, går att läsa. */
async function recordedServer() {
  await server.io.close()
  const store = localStore(':memory:')
  let saved: Session | undefined
  server = createServer({ ...store, save: session => { saved = session; return store.save(session) } })
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  url = 'http://127.0.0.1:' + (server.http.address() as AddressInfo).port
  return { store, saved: () => saved! }
}

const choose = (phone: { socket: Client }, level: unknown) =>
  new Promise<boolean>(resolve => phone.socket.emit('level', level as 'adult', resolve))

it('en spelare som väljer Barn har level child efter återanslutning', async () => {
  const { id } = await room()
  const phone = await join(id)
  expect(await choose(phone, 'child')).toBe(true)
  phone.socket.close()
  const back = await join(id, phone.token)
  expect(back.seen.roster[0].level).toBe('child')
})

it('nekar ett saknat eller ogiltigt val', async () => {
  const { id } = await room()
  const phone = await join(id)
  for (const value of [undefined, null, '', 'teenager', 7, {}]) expect(await choose(phone, value)).toBe(false)
  expect(phone.seen.roster[0].level).toBeUndefined()
})

it('den som inte har valt räknas inte och syns inte för andra', async () => {
  const { tv, id } = await room()
  const first = await join(id)
  await choose(first, 'adult')
  await join(id)
  await vi.waitFor(() => expect(tv.seen.players).toBe(1))
  expect(tv.seen.roster).toHaveLength(1)
  expect(tv.seen.roster[0].level).toBe('adult')
  expect(first.seen.players).toBe(1)
})

it('den som inte har valt är inte med när spelet startar, och platserna räknas från 1', async () => {
  const { tv, id } = await room()
  const slow = await join(id)
  // Namnet följer kroppen (beslut 2026-12-28).
  const names: string[] = []
  for (let i = 0; i < 2; i++) {
    const phone = await join(id)
    await choose(phone, 'adult')
    await vi.waitFor(() => expect(phone.seen.roster).toHaveLength(1))
    names.push(phone.seen.roster[0]!.name)
  }
  tv.socket.emit('start')
  await vi.waitFor(() => expect(tv.seen.game?.phase).toBe('intro'))
  expect(tv.seen.game!.players).toBe(2)
  expect(tv.seen.game!.names).toEqual(names)
  expect(tv.seen.roster.map(p => [p.seat, p.name])).toEqual([[1, names[0]], [2, names[1]]])
  await vi.waitFor(() => expect(slow.seen.rejected).toBe(true))
  const again = connect(slow.token)
  again.socket.emit('join', id)
  // #1317 (beslut 2026-12-30): med QR-koden kommer hen sedan in som ny.
  await vi.waitFor(() => expect(again.seen.game?.joining).toBe('choose'))
})

it('valet går att ändra i lobbyn men inte när spelet har startat', async () => {
  const { tv, id } = await room()
  const [a, b] = [await join(id), await join(id)]
  await choose(a, 'adult')
  await choose(b, 'adult')
  expect(await choose(a, 'child')).toBe(true)
  tv.socket.emit('start')
  await vi.waitFor(() => expect(a.seen.game?.phase).toBe('intro'))
  a.socket.emit('level', 'adult')
  a.socket.emit('pause')
  await vi.waitFor(() => expect(a.seen.game?.paused).toBe(true))
  expect(a.seen.roster[0].level).toBe('child')
})

it('nekar direkt när 30 har skannat, även om någon inte har valt', async () => {
  const { id } = await room()
  await Promise.all(Array.from({ length: 30 }, () => join(id)))
  const late = connect()
  const rejected = new Promise<void>(resolve => late.socket.once('rejected', () => resolve()))
  late.socket.emit('join', id)
  await rejected
  expect(late.seen.rejected).toBe(true)
})

it('mord lottas aldrig när ett barn är med, även om barnets mobil är borta vid start', async () => {
  const store = await recordedServer()
  const { tv, id } = await room()
  const adult = await join(id)
  const child = await join(id)
  await choose(adult, 'adult')
  await choose(child, 'child')
  child.socket.close()
  // Händelsen lottas: många omstarter så att ett mord skulle ha hunnit komma.
  for (let round = 0; round < 40; round++) {
    tv.socket.emit('start', 'traditional')
    await vi.waitFor(() => expect(tv.seen.game?.phase).toBe('intro'))
    expect(store.saved().game?.mystery?.event).toBeDefined()
    expect(store.saved().game?.mystery?.event).not.toBe('murder')
    tv.socket.emit('host', 'restart')
    await vi.waitFor(() => expect(tv.seen.game?.phase).toBe('lobby'))
  }
})

it('ett barn som väljer efter att mysteriet lottats kommer inte med, och vuxen kan inte bli barn', async () => {
  const { tv, id } = await room()
  const slow = await join(id)
  const [a, b] = [await join(id), await join(id)]
  await choose(a, 'adult')
  await choose(b, 'adult')
  tv.socket.emit('start', 'traditional')
  await vi.waitFor(() => expect(a.seen.game?.phase).toBe('intro'))
  await vi.waitFor(() => expect(slow.seen.rejected).toBe(true))
  slow.socket.emit('level', 'child')
  a.socket.emit('level', 'child')
  const late = connect()
  // #1317: den nya får välja nisse, och räknas inte förrän valet är gjort.
  late.socket.emit('join', id)
  await vi.waitFor(() => expect(late.seen.game?.joining).toBe('choose'))
  a.socket.emit('pause')
  await vi.waitFor(() => expect(a.seen.game?.paused).toBe(true))
  expect(tv.seen.roster.map(p => p.level)).toEqual(['adult', 'adult'])
})

it('mord lottas inte efter omstart när någon har bytt till barn', async () => {
  const store = await recordedServer()
  const { tv, id } = await room()
  const [a, b] = [await join(id), await join(id)]
  await choose(a, 'adult')
  await choose(b, 'adult')
  for (let round = 0; round < 40; round++) {
    tv.socket.emit('start', 'traditional')
    await vi.waitFor(() => expect(tv.seen.game?.phase).toBe('intro'))
    if (round) expect(store.saved().game?.mystery?.event).not.toBe('murder')
    tv.socket.emit('host', 'restart')
    await vi.waitFor(() => expect(tv.seen.game?.phase).toBe('lobby'))
    if (!round) expect(await choose(b, 'child')).toBe(true)
  }
})

it.each([
  { level: 'child' as const, phase: 'lobby' },
  { level: 'adult' as const, phase: 'intro' }
])('ett sparat mord med en $level som spelar öppnas i $phase', async ({ level, phase }) => {
  const first = await recordedServer()
  const token = randomUUID()
  const tv = connect(token)
  const id = await new Promise<string>(resolve => { tv.socket.once('room', resolve); tv.socket.emit('create') })
  const [a, b] = [await join(id), await join(id)]
  await choose(a, 'adult')
  await choose(b, level)
  tv.socket.emit('start')
  await vi.waitFor(() => expect(tv.seen.game?.phase).toBe('intro'))
  const session = first.saved()
  await server.io.close()
  // Ett spel som sparades innan spärren fanns.
  const game = session.game!
  const second = await recordedServer()
  await second.store.save({ ...session, version: 0, game: { ...game, mystery: { ...game.mystery!, event: 'murder' } } })
  const back = connect(token)
  back.socket.emit('create')
  await vi.waitFor(() => expect(back.seen.game?.phase).toBe(phase))
})

it('valet tas bort först när spelet är slut', () => {
  const profiles = { a: { id: 'N01', seat: 1, name: 'Ada', level: 'child' as const } }
  const final = { ...newGame(), phase: 'final' as const }
  expect(withoutLevels(profiles, final)).toEqual(profiles)
  // Ingen löste mysteriet: spelet fortsätter och valet behövs.
  expect(withoutLevels(profiles, { ...final, solved: [] })).toEqual(profiles)
  for (const over of [{ ...final, solved: ['a'] }, { ...final, winner: 'a' }]) {
    expect(withoutLevels(profiles, over)!.a).not.toHaveProperty('level')
  }
})

// #899: nissen väljs innan man räknas som spelare. Två kan inte få samma, även när de bläddrar samtidigt.
it('två som väljer nisse samtidigt får aldrig samma', async () => {
  const { id } = await room()
  const phones = [await join(id), await join(id)]
  for (let i = 0; i < 40; i++) {
    for (const [index, phone] of phones.entries()) phone.socket.emit('browse', 'figure', i % 2 === index ? 1 : -1)
    await Promise.all(phones.map(phone => choose(phone, 'ogiltigt')))
    expect(phones[0]!.seen.roster[0]!.id).not.toBe(phones[1]!.seen.roster[0]!.id)
  }
})
