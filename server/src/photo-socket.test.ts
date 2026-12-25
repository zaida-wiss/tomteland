// #683 (beslut 2026-12-24): spelarens egen bild skickas till servern och visas för alla.
// Den finns bara i rummets minne och tas bort vid Avsluta (#700), senast vid midnatt när spelet är slut.
import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createServer } from './server.js'
import { localStore, type Store, type Session } from './store.js'
import { newGame, play, type Command, type Game } from './engine.js'

const photo = 'data:image/jpeg;base64,cGVsbGU='
const other = 'data:image/jpeg;base64,cGlh'

let server: ReturnType<typeof createServer>
let store: Store
let saved: string[]
const clients: Socket[] = []
// Flyttar serverns klocka framåt.
let later = 0
const seen = new Map<Socket, Record<number, string>>()

async function start() {
  server = createServer({ ...store, close: () => {} }, () => Date.now() + later)
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
}

beforeEach(async () => {
  saved = []
  later = 0
  const inner = localStore(':memory:')
  store = { ...inner, save: (session: Session) => { saved.push(JSON.stringify(session)); return inner.save(session) } }
  await start()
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
  const photos: Record<number, string> = {}
  seen.set(socket, photos)
  socket.on('photos', (changes: Record<string, string | null>) => {
    for (const [seat, value] of Object.entries(changes)) {
      if (value === null) delete photos[Number(seat)]
      else photos[Number(seat)] = value
    }
  })
  return socket
}

const once = (socket: Socket, event: string) => new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
const answered = { timeout: 4000 }
const has = (socket: Socket, photos: Record<number, string>) => expect.poll(() => seen.get(socket), answered).toEqual(photos)
// En extra create på en upptagen anslutning avvisas efter allt som skickats före den.
const flush = (socket: Socket) => once(socket.emit('create'), 'rejected')

async function lobby() {
  const owner = randomUUID()
  const tokens = [randomUUID(), randomUUID()]
  const tv = connect(owner)
  const [id] = await once(tv.emit('create'), 'room')
  const phones = []
  for (const token of tokens) {
    const phone = connect(token)
    await once(phone.emit('join', id).emit('level', 'adult'), 'roster')
    phones.push(phone)
  }
  return { tv, phones, id: String(id), owner, tokens }
}

it('visar bilden för TV:n och alla mobiler, även dem som ansluter senare, utan att spara den', async () => {
  const { tv, phones, id, owner } = await lobby()
  phones[0].emit('photo', photo)
  for (const socket of [tv, ...phones]) await has(socket, { 1: photo })
  phones[1].emit('photo', other)
  await has(tv, { 1: photo, 2: other })

  // En omladdad TV får alla bilder på nytt.
  const second = connect(owner)
  second.emit('create')
  await has(second, { 1: photo, 2: other })

  const late = connect(randomUUID())
  late.emit('join', id).emit('level', 'child')
  await has(late, { 1: photo, 2: other })
  expect(saved.join()).not.toContain('data:image')
})

it('håller tillbaka bilden tills spelaren är med', async () => {
  const { tv, id } = await lobby()
  const phone = connect(randomUUID())
  phone.emit('join', id).emit('photo', photo)
  await flush(phone)
  expect(seen.get(tv)).toEqual({})
  phone.emit('level', 'adult')
  await has(tv, { 3: photo })
})

it('tar bort bilden när spelaren ångrar sig och godtar bara en liten jpeg-bild', async () => {
  const { tv, phones } = await lobby()
  phones[0].emit('photo', photo)
  await has(tv, { 1: photo })
  for (const bad of ['https://example.com/a.jpg', 'data:image/svg+xml;base64,cGVsbGU=', 'data:image/jpeg;base64,a" onload="x',
    'data:image/jpeg;base64,' + 'a'.repeat(200000), 7, {}]) phones[0].emit('photo', bad)
  await flush(phones[0])
  expect(seen.get(tv)).toEqual({ 1: photo })
  phones[0].emit('photo', null)
  await has(tv, {})
})

// Ett rum mitt i spelet, sparat som en tidigare process skulle ha lämnat det. Mobilerna skickar sina bilder på nytt.
async function resumed(phase: Game['phase']) {
  const { id, owner, tokens } = await lobby()
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
  const session = (await store.find({ _id: id }, new Date()))!
  const players = Object.keys(session.members)
  let game: Game = play(newGame(), { type: 'start', players })!
  while (game.phase !== phase) {
    game = players.reduce((g, player) => play(g, { type: 'done', player } as Command)!, game)
    game = play(game, { type: 'next', player: players[0] })!
  }
  const thinking = phase === 'final' ? { finalClock: { stage: 'thinking' as const, deadline: Date.now() + 600000 } } : {}
  await store.save({ ...session, game: { ...game, ...thinking }, version: session.version + 1 })
  await start()
  const tv = connect(owner)
  await once(tv.emit('create'), 'room')
  const phones = []
  for (const [i, token] of tokens.entries()) {
    const phone = connect(token)
    phone.emit('join', id).emit('photo', i ? other : photo)
    phones.push(phone)
  }
  await has(tv, { 1: photo, 2: other })
  const { culprit, item, place, motive } = game.mystery!.solution
  return { tv, phones, id, tokens, answer: { seat: players.indexOf(culprit) + 1, item, place, motive } }
}

const winner = (socket: Socket) => new Promise<void>(resolve => socket.on('game', (game: { winner?: number, final?: { closed: boolean } }) => {
  if (game.winner || game.final?.closed) resolve()
}))

// Beslut 2026-12-24 (#700): bilden är kvar på vinnarvyn tills någon trycker Avsluta.
it('behåller bilderna när en vinnare är utsedd, även för den som ansluter igen, tills Avsluta', async () => {
  const { tv, phones, answer, id, tokens } = await resumed('round-7')
  const decided = winner(tv)
  phones[0].emit('guess', answer.seat, answer.item, answer.place, answer.motive)
  await decided
  await flush(phones[0])
  for (const socket of [tv, ...phones]) await has(socket, { 1: photo, 2: other })

  // Telefonen skickar sin bild igen när den ansluter på nytt, och den tas emot.
  phones[0].close()
  const again = connect(tokens[0])
  again.emit('join', id).emit('photo', other)
  await has(tv, { 1: other, 2: other })
  expect(saved.join()).not.toContain('data:image')

  const ended = once(again, 'ended')
  tv.emit('end')
  await ended
  const after = connect(tokens[1])
  await once(after.emit('join', id), 'missingRoom')
  expect(seen.get(after)).toEqual({})
})

it('behåller bilderna när finalen är löst', async () => {
  const { tv, phones, answer } = await resumed('final')
  const decided = winner(tv)
  phones[0].emit('seal', [answer])
  phones[1].emit('seal', [answer])
  await decided
  await flush(phones[0])
  for (const socket of [tv, ...phones]) await has(socket, { 1: photo, 2: other })
})

it('tar bort ett avslutat spels bilder vid midnatt om ingen trycker Avsluta', async () => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
  const { tv, phones, answer } = await resumed('round-7')
  const decided = winner(tv)
  phones[0].emit('guess', answer.seat, answer.item, answer.place, answer.motive)
  await decided

  later = 25 * 3600000
  await vi.advanceTimersByTimeAsync(60000)
  for (const socket of [tv, ...phones]) await has(socket, {})
  phones[0].emit('photo', photo)
  await flush(phones[0])
  expect(seen.get(tv)).toEqual({})
})

it('visar bilderna också efter att spelet startat', async () => {
  const { tv, phones } = await lobby()
  phones[0].emit('photo', photo)
  phones[1].emit('photo', other)
  await has(tv, { 1: photo, 2: other })
  const started = new Promise<void>(resolve => tv.on('game', (game: { phase?: string }) => {
    if (game.phase && game.phase !== 'lobby') resolve()
  }))
  tv.emit('start', 'family')
  await started
  for (const socket of [tv, ...phones]) await has(socket, { 1: photo, 2: other })
})

it('klarar av en bild från den som inte valt nivå när spelet startar', async () => {
  const { tv, phones, id } = await lobby()
  const idle = connect(randomUUID())
  await once(idle.emit('join', id), 'roster')
  idle.emit('photo', other)
  phones[0].emit('photo', photo)
  phones[1].emit('photo', other)
  await has(tv, { 1: photo, 2: other })
  const started = new Promise<void>(resolve => tv.on('game', (game: { phase?: string }) => {
    if (game.phase && game.phase !== 'lobby') resolve()
  }))
  tv.emit('start', 'family')
  await started
  for (const socket of [tv, ...phones]) await has(socket, { 1: photo, 2: other })
})
