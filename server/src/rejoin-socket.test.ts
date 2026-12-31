// #1306, beslut 2026-12-30: QR-koden tar tillbaka spelaren med namn och bild. Den som inte kommer tillbaka
// före midnatt får sin bild och sitt riktiga namn raderade.
import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { createServer } from './server.js'
import { localStore, type Store, type Session } from './store.js'

// 10 januari 2027 kl. 23.00 svensk tid. Midnatt infaller en timme senare.
const ELEVEN = Date.UTC(2027, 0, 10, 22)
const HOUR = 3600000
const photo = 'data:image/jpeg;base64,cGVsbGU='

let server: ReturnType<typeof createServer>
let store: Store
let saved: Session | undefined
let now = ELEVEN
const clients: Socket[] = []
const seen = new Map<Socket, { photos: Record<number, string>, roster: ElfProfile[], game?: GameView }>()

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
  now = ELEVEN
  const inner = localStore(':memory:')
  store = { ...inner, save: (session: Session) => { saved = session; return inner.save(session) } }
  server = createServer({ ...store, close: () => {} }, () => now)
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
})

afterEach(async () => {
  vi.useRealTimers()
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
  seen.clear()
  store.close()
})

function connect(token: string) {
  const { port } = server.http.address() as AddressInfo
  const socket = io('http://127.0.0.1:' + port, { auth: { token }, reconnection: false })
  clients.push(socket)
  const state: { photos: Record<number, string>, roster: ElfProfile[], game?: GameView } = { photos: {}, roster: [] }
  seen.set(socket, state)
  socket.on('photos', (changes: Record<string, string | null>) => {
    for (const [seat, value] of Object.entries(changes)) {
      if (value === null) delete state.photos[Number(seat)]
      else state.photos[Number(seat)] = value
    }
  })
  socket.on('roster', roster => { state.roster = roster })
  socket.on('game', game => { state.game = game })
  return socket
}

const once = (socket: Socket, event: string) => new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
const answered = { timeout: 4000 }
const at = (socket: Socket) => seen.get(socket)!
const elf = (tv: Socket, seat: number) => at(tv).roster.find(p => p.seat === seat)

async function game() {
  const owner = randomUUID()
  const tv = connect(owner)
  const [id] = await once(tv.emit('create'), 'room') as [string]
  const tokens = [randomUUID(), randomUUID()]
  const phones: Socket[] = []
  for (const [index, token] of tokens.entries()) {
    const phone = connect(token)
    await once(phone.emit('join', id), 'private')
    phone.emit('level', 'adult')
    phone.emit('playerName', ['Kim', 'Alex'][index])
    phone.emit('photo', photo)
    phones.push(phone)
  }
  await expect.poll(() => at(tv).roster.map(p => p.playerName), answered).toEqual(['Kim', 'Alex'])
  tv.emit('start')
  await expect.poll(() => at(tv).game?.phase, answered).toBe('intro')
  return { tv, id, tokens, phones, owner }
}

async function leave(tv: Socket, phone: Socket) {
  phone.emit('leave')
  await expect.poll(() => elf(tv, 2)?.status, answered).toBe('left')
  phone.close()
}

async function comeBack(id: string, token: string) {
  const phone = connect(token)
  await once(phone.emit('join', id), 'private')
  return phone
}

it('QR-koden tar tillbaka samma spelare med nisse, namn, bild och saldo', async () => {
  const { tv, id, tokens, phones } = await game()
  const before = { name: elf(tv, 2)!.name, coins: elf(tv, 2)!.coins }
  await leave(tv, phones[1]!)
  const back = await comeBack(id, tokens[1]!)
  await expect.poll(() => elf(tv, 2)?.status, answered).toBe('online')
  expect(elf(tv, 2)).toMatchObject({ ...before, playerName: 'Alex' })
  await expect.poll(() => at(back).game?.me?.left, answered).toBe(false)
  await expect.poll(() => at(tv).photos[2], answered).toBe(photo)
  // Den första vyn säger aldrig att spelaren har lämnat: då skulle mobilen koppla ner sig igen.
})

it('vid midnatt raderas bild och riktigt namn för den som har lämnat, men inte för de andra', async () => {
  const { tv, phones } = await game()
  await leave(tv, phones[1]!)
  now = ELEVEN + HOUR - 1000
  await vi.advanceTimersByTimeAsync(60000)
  expect(at(tv).photos[2]).toBe(photo)

  now = ELEVEN + HOUR + 1000
  await vi.advanceTimersByTimeAsync(60000)
  await expect.poll(() => at(tv).photos, answered).toEqual({ 1: photo })
  await expect.poll(() => elf(tv, 2)?.playerName, answered).toBeUndefined()
  expect(elf(tv, 1)?.playerName).toBe('Kim')
  expect(JSON.stringify(saved)).not.toContain('Alex')
})

it('den som kommer tillbaka före midnatt behåller bild och namn', async () => {
  const { tv, id, tokens, phones } = await game()
  await leave(tv, phones[1]!)
  await comeBack(id, tokens[1]!)
  await expect.poll(() => elf(tv, 2)?.status, answered).toBe('online')
  now = ELEVEN + HOUR + 1000
  await vi.advanceTimersByTimeAsync(60000)
  // En extra create på en upptagen anslutning avvisas efter allt som skickats före den.
  await once(tv.emit('create'), 'rejected')
  expect(at(tv).photos[2]).toBe(photo)
  expect(elf(tv, 2)?.playerName).toBe('Alex')
})

it('den som kommer tillbaka efter midnatt får tillbaka spelaren, men namnet är raderat', async () => {
  const { tv, id, tokens, phones } = await game()
  await leave(tv, phones[1]!)
  now = ELEVEN + 2 * HOUR
  await comeBack(id, tokens[1]!)
  await expect.poll(() => elf(tv, 2)?.status, answered).toBe('online')
  expect(elf(tv, 2)?.playerName).toBeUndefined()
  expect(at(tv).photos[2]).toBeUndefined()
})

it('nattrensningen tar namnet även ur ett spel utan öppet rum', async () => {
  const session: Session = { _id: 'stängt', owner: 'o', code: 'c', members: { a: '1', b: '2' }, rings: 0, version: 0, expires: new Date(ELEVEN + 14 * 24 * HOUR),
    profiles: { a: { id: 'N01', seat: 1, name: 'Bus', playerName: 'Kim', level: 'adult' }, b: { id: 'N02', seat: 2, name: 'Bo', playerName: 'Alex', level: 'adult' } },
    game: { phase: 'intro', players: ['a', 'b'], left: ['b'], away: { b: { at: ELEVEN, phase: 'intro' } }, done: [], paused: false, starters: [] } }
  await store.save(session)
  await store.purge(new Date(ELEVEN + HOUR), ELEVEN + HOUR, [])
  const kept = await store.find({ _id: 'stängt' }, new Date(ELEVEN + HOUR))
  expect(kept?.profiles?.b?.playerName).toBeUndefined()
  expect(kept?.profiles?.a?.playerName).toBe('Kim')
})

// #1382: namnen raderas först när spelet verkligen är slut. Vinnaren och avslöjandet visar förnamnet (#1134),
// och löser ingen mysteriet fortsätter spelet. Ett avslutat spels namn raderas senast vid midnatt, som bilderna.
async function finalGuesses(correct: boolean) {
  const { tv, id, tokens, phones, owner } = await game()
  for (const socket of [tv, ...phones]) socket.close()
  await server.io.close()
  const session = saved!
  const players = Object.keys(session.members)
  const final = { ...session.game!, phase: 'final' as const, done: [], ready: undefined, wait: undefined, finalClock: { stage: 'thinking' as const, deadline: ELEVEN + 600000 } }
  await store.save({ ...session, game: final, version: session.version + 1 })
  server = createServer({ ...store, close: () => {} }, () => now)
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const screen = connect(owner)
  await once(screen.emit('create'), 'room')
  const back = [await comeBack(id, tokens[0]!), await comeBack(id, tokens[1]!)]
  await expect.poll(() => elf(screen, 2)?.status, answered).toBe('online')
  const { solution } = final.mystery!
  const guess = correct ? solution : { ...solution, item: 'fel' }
  back[0]!.emit('seal', [guess])
  back[1]!.emit('seal', [{ ...solution, item: 'fel' }])
  await expect.poll(() => at(screen).game?.final?.closed ?? !!at(screen).game?.winner, answered).toBe(true)
  return { tv: screen, players }
}

it('namnen finns kvar när ingen löste finalen och spelet fortsätter', async () => {
  const { tv } = await finalGuesses(false)
  expect(at(tv).roster.map(p => p.playerName)).toEqual(['Kim', 'Alex'])
  expect(Object.values(saved!.profiles!).map(p => p.playerName)).toEqual(['Kim', 'Alex'])
})

it('namnen finns kvar för vinnaren och avslöjandet, och raderas senast vid midnatt', async () => {
  const { tv } = await finalGuesses(true)
  await expect.poll(() => at(tv).game?.winner, answered).toBe(1)
  expect(at(tv).roster.map(p => p.playerName)).toEqual(['Kim', 'Alex'])
  now = ELEVEN + HOUR - 1000
  await vi.advanceTimersByTimeAsync(60000)
  expect(Object.values(saved!.profiles!).map(p => p.playerName)).toEqual(['Kim', 'Alex'])

  now = ELEVEN + HOUR + 1000
  await vi.advanceTimersByTimeAsync(60000)
  await expect.poll(() => at(tv).roster.map(p => p.playerName), answered).toEqual([undefined, undefined])
  expect(JSON.stringify(saved)).not.toContain('Kim')
  expect(JSON.stringify(saved)).not.toContain('Alex')
})
