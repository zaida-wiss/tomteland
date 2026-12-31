import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { createServer } from './server.js'
import { localStore } from './store.js'
import { newGame, play, type Command, type Game } from './engine.js'

const clients: Socket[] = []
let server: ReturnType<typeof createServer>
let directory: string
let tvRoom: unknown

async function start() {
  directory ??= mkdtempSync(join(tmpdir(), 'tomteland-guess-'))
  server = createServer(join(directory, 'sessions.sqlite'))
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
}

const buffered = new WeakMap<Socket, GameView[]>()

function connect(token: string) {
  const { port } = server.http.address() as AddressInfo
  const socket = io('http://127.0.0.1:' + port, { auth: { token }, reconnection: false })
  // Vyerna sparas från start: en vy kan komma direkt efter anslutningen, innan testet hunnit lyssna (#761).
  const early: GameView[] = []
  socket.on('game', (game: GameView) => early.push(game))
  buffered.set(socket, early)
  clients.push(socket)
  return socket
}

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
  rmSync(directory, { recursive: true })
})

function once(socket: Socket, event: string) {
  return new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
}

// Väntar på själva svaret i stället för en fast tid, så att en långsam maskin inte fäller testet.
const answered = { timeout: 4000 }
const pause = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// Ett rum med TV och tre mobiler, sparat mitt i minispel 7 med 50 tomtepengar var.
async function roundSeven(phase: Game['phase'] = 'round-7', extra: (players: string[]) => Partial<Game> = () => ({})) {
  await start()
  const owner = randomUUID()
  const tokens = [randomUUID(), randomUUID(), randomUUID()]
  const [id] = await once(connect(owner).emit('create'), 'room')
  for (const token of tokens) await once(connect(token).emit('join', id).emit('level', 'adult'), 'roster')
  await server.io.close()
  const store = localStore(join(directory, 'sessions.sqlite'))
  const session = await store.find({ _id: String(id) }, new Date())
  if (!session) throw new Error('Sessionen saknas')
  const players = Object.keys(session.members)
  let game: Game = play(newGame(), { type: 'start', players })!
  while (game.phase !== phase) {
    game = players.reduce((g, player) => play(g, { type: 'done', player } as Command)!, game)
    game = play(game, { type: 'next', player: players[0] })!
  }
  // Finalen i betänketid (#367), med en klocka i verklig tid så att tickarna inte flyttar fasen under testet.
  const thinking = phase === 'final' ? { finalClock: { stage: 'thinking' as const, deadline: Date.now() + 600000 } } : {}
  game = { ...game, coins: Object.fromEntries(players.map(p => [p, 50])), ...thinking, ...extra(players) }
  await store.save({ ...session, game, version: session.version + 1 })
  store.close()
  await start()
  const tv = connect(owner)
  const phones = tokens.map(token => connect(token))
  await once(tv.emit('create'), 'room')
  for (const phone of phones) await once(phone.emit('join', id).emit('level', 'adult'), 'roster')
  tvRoom = id
  return { tv, phones, game, players }
}

function collect(socket: Socket) {
  const games = buffered.get(socket)!
  const rosters: ElfProfile[][] = []
  const rejections: number[] = []
  socket.on('roster', (roster: ElfProfile[]) => rosters.push(roster))
  socket.on('rejected', () => rejections.push(1))
  return { games, rosters, rejections }
}

it('en gissning från en mobil är gratis, ger antal rätt till alla', async () => {
  const { tv, phones, game } = await roundSeven()
  const seen = [tv, phones[1]].map(collect)
  phones[0].emit('guess', game.mystery!.solution.culprit, 'fel', 'fel', 'fel')
  for (const { games, rejections } of seen) {
    await expect.poll(() => games.at(-1)?.guessResults, answered).toEqual([{ seat: 1, correct: 1 }])
    expect(rejections).toEqual([])
  }
  await expect.poll(() => seen[0].rosters.at(-1)?.map(p => p.coins), answered).toEqual([50, 50, 50])
})

it('avvisar ogiltig indata och gissningar från TV:n eller utan plats vid bordet', async () => {
  const { tv, phones } = await roundSeven()
  const asPhone = collect(phones[0])
  const asTv = collect(tv)
  phones[0].emit('guess', 'N31', 'x', 'x', 'x')
  phones[0].emit('guess', 'N01', 42, 'x', 'x')
  phones[0].emit('guess', 1, 'x', 'x', 'x')
  tv.emit('guess', 'N01', 'x', 'x', 'x')
  await expect.poll(() => asPhone.rejections, answered).toHaveLength(3)
  await expect.poll(() => asTv.rejections, answered).toHaveLength(1)
  // Negativt: ingen gissning ska ha registrerats. Väntan här ger de ogiltiga gissningarna tid att felaktigt slå igenom.
  await pause(300)
  expect(asPhone.games.at(-1)?.guessResults).toBeUndefined()
})

it('ett dubbeltryck på Gissa kastar inte ut spelaren och ger bara en gissning', async () => {
  const { phones, tv } = await roundSeven()
  const phone = collect(phones[0])
  const screen = collect(tv)
  phones[0].emit('guess', 'N02', 'x', 'x', 'x')
  phones[0].emit('guess', 'N02', 'x', 'x', 'x')
  await expect.poll(() => screen.games.at(-1)?.guessResults, answered).toHaveLength(1)
  // Negativt: det andra klicket ska inte ge en gissning till. Väntan här ger det tid att felaktigt slå igenom.
  await pause(300)
  expect(phone.rejections).toEqual([])
  expect(screen.games.at(-1)?.guessResults).toHaveLength(1)
  await expect.poll(() => screen.rosters.at(-1)?.map(p => p.coins), answered).toEqual([50, 50, 50])
})

it('en helt rätt gissning avslutar spelet för alla klienter i samma uppdatering', async () => {
  const { tv, phones, game } = await roundSeven()
  const seen = [tv, ...phones].map(collect)
  const { solution } = game.mystery!
  phones[1].emit('guess', solution.culprit, solution.item, solution.place, solution.motive)
  for (const { games, rejections } of seen) {
    await expect.poll(() => games.at(-1), answered).toMatchObject({ phase: 'final', winner: 2 })
    expect(rejections).toEqual([])
    // Ingen tidigare uppdatering har röjt vinnaren.
    expect(games.slice(0, -1).filter(g => g.winner !== undefined)).toEqual([])
  }
})

it('förseglade slutgissningar bedöms när alla lämnat, och inget svar når någon klient', async () => {
  const { tv, phones, game } = await roundSeven('final')
  const seen = [tv, ...phones].map(collect)
  const { solution } = game.mystery!
  const right = { culprit: solution.culprit, item: solution.item, place: solution.place, motive: solution.motive }
  phones[0].emit('seal', [right])
  phones[0].emit('seal', [right])
  await expect.poll(() => seen[0].games.at(-1)?.final, answered).toMatchObject({ closed: false, sealed: [1], waiting: [2, 3] })
  expect(seen[0].games.at(-1)?.final?.clock?.stage).toBe('thinking')
  phones[1].emit('seal', [])
  phones[2].emit('seal', [{ ...right, item: 'fel' }])
  for (const { games, rejections } of seen) {
    await expect.poll(() => games.at(-1)?.final, answered).toMatchObject({ closed: true, waiting: [] })
    expect(rejections).toEqual([])
    // Bara den första hade rätt och vinner (#126). Vyn bär aldrig någons svar eller lösningen.
    expect(games.at(-1)?.winner).toBe(1)
    for (const secret of [solution.item, solution.place, solution.motive]) expect(JSON.stringify(games.at(-1)?.final)).not.toContain(secret)
    // Lösningen når ingen klient före vinnaren (#128).
    expect(games.slice(0, -1).filter(g => g.reveal !== undefined)).toEqual([])
    expect(games.slice(0, -1).filter(g => g.winner !== undefined)).toEqual([])
  }
  expect(seen[0].games.at(-1)?.reveal).toEqual({ culprit: right.culprit, item: right.item, place: right.place, motive: right.motive, event: expect.stringMatching(/^(theft|disappearance|murder|kidnapping)$/), story: expect.any(String), clip: expect.stringMatching(/^berattare-losning-/) })
  for (const phone of seen.slice(1)) expect(phone.games.at(-1)?.reveal).toBeUndefined()
})

it('avvisar ogiltig slutgissning och försegling från TV:n', async () => {
  const { tv, phones } = await roundSeven('final')
  const phone = collect(phones[0])
  const screen = collect(tv)
  const answer = { culprit: 'N01', item: 'x', place: 'x', motive: 'x' }
  for (const bad of ['x', [null], [{ ...answer, culprit: 'N31' }], [{ ...answer, item: 4 }], [answer, answer, answer]]) phones[0].emit('seal', bad)
  tv.emit('seal', [answer])
  await expect.poll(() => phone.rejections.length, answered).toBeGreaterThanOrEqual(4)
  await expect.poll(() => screen.rejections, answered).toHaveLength(1)
  // Negativt: ingen försegling ska ha registrerats. Väntan här ger de ogiltiga försegligarna tid att felaktigt slå igenom.
  await pause(300)
  expect(phone.games.at(-1)?.final?.sealed ?? []).toEqual([])
})

// #691: nattrensningen behöver veta när ett spel blev avslutat.
it('ett avslutat spel sparas med tidpunkten då det blev klart', async () => {
  const { tv, phones, game } = await roundSeven()
  const screen = collect(tv)
  const { solution } = game.mystery!
  const before = Date.now()
  phones[1].emit('guess', solution.culprit, solution.item, solution.place, solution.motive)
  await expect.poll(() => screen.games.at(-1)?.winner, answered).toBe(2)
  const store = localStore(join(directory, 'sessions.sqlite'))
  const saved = await store.find({ _id: String(tvRoom) }, new Date())
  store.close()
  expect(saved?.finishedAt).toBeGreaterThanOrEqual(before)
})

// #632: en köpt fördel används från mobilen i förberedelsen före minispelet, och försvinner ur spelarens panel.
it('en köpt fördel används från mobilen och försvinner, och TV:n får aldrig se den', async () => {
  const advantage = { id: 'f1', kind: 'peek' as const, price: 40 }
  const { tv, phones, players } = await roundSeven('round-7', ([first, second]) => ({
    ready: [], advantages: { [first]: [advantage] },
    // Den andra har hört ett fritt samtal, så att Tjuvkika (#497) har något att visa.
    tips: [{ player: second, phase: 'round-6', rings: 1, text: 0, answered: true }]
  }))
  const phone = collect(phones[0])
  const screen = collect(tv)
  await expect.poll(() => phone.games.at(-1)?.advantages, answered).toEqual([advantage])
  expect(phone.games.at(-1)?.targets).toEqual([2, 3])
  phones[0].emit('use', 'finns-inte', 2)
  phones[0].emit('use', 42)
  phones[0].emit('use', 'f1', 'b')
  phones[0].emit('use', 'f1', 2)
  phones[0].emit('use', 'f1', 2)
  await expect.poll(() => phone.games.at(-1)?.advantages, answered).toEqual([])
  // Kort väntan så att dubbeltrycket också hunnit besvaras.
  await pause(300)
  // Felaktig indata avvisas. En fördel som inte längre finns är ett dubbeltryck och kastar ingen ur spelet.
  expect(phone.rejections).toHaveLength(2)
  expect(phone.games.at(-1)?.advantages).toEqual([])
  expect(screen.games.every(g => !('advantages' in g) && !('targets' in g))).toBe(true)
  expect(players).toHaveLength(3)
})
