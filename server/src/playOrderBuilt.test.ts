import { existsSync } from 'node:fs'
import { narration, narrationManuscript } from './narration.js'
import { once as nodeOnce } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import type { AddressInfo } from 'node:net'
import { io, type Socket } from 'socket.io-client'
import { describe, expect, it } from 'vitest'
import { createServer } from './server.js'
import { localStore } from './store.js'
import { newGame, play, view, type Command, type Game, type RoundContext } from './engine.js'
import { drawPlaces, MINIGAMES, startMinigame, type Minigame } from './playOrder.js'

// Inkopplingarna (#723–#727, #729, #730): varje färdigt minispel startar på sin lottade plats,
// går att ta sig förbi och spelet går vidare. Testgräns: play() och view().
const players = ['a', 'b', 'c', 'd']
const drawOrder = (draw?: (size: number) => number) => drawPlaces([...MINIGAMES], draw) as Minigame[]
const context = (wired = true): RoundContext => ({ now: 1000, online: players, wired })
const run = (game: Game, command: Command, at = context()) => {
  const next = play(game, command, at)
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
/** Spelet har nått ”redo” före minispelet på plats 2, där `id` ligger. */
function preparing(id: Minigame, who = players, wired = true) {
  const at = { now: 1000, online: who, wired }
  let game = run(newGame(), { type: 'start', players: who }, at)
  game = { ...game, order: [id, ...game.order!.filter(other => other !== id)] }
  game = run(game, { type: 'host', action: 'introdone' }, at)
  // Inkopplat presenteras Would you rather först och börjar när alla är redo (#1132).
  if (wired) for (const player of who) game = run(game, { type: 'ready', phase: game.phase, player }, at)
  // Förbi resultatlistan (#760) och skärmen med vad som har hänt (#946).
  game = run(game, { type: 'host', action: 'skip' }, at)
  game = run(game, { type: 'host', action: 'skip' }, at)
  return run(game, { type: 'host', action: 'skip' }, at)
}
const allReady = (game: Game, who: string[]) => who.reduce((g, player) => run(g, { type: 'ready', phase: g.phase, player }, { now: 1000, online: who }), game)
// Före loppet ställer alla in mobilen och trycker Redo en gång till (#1159).
const ready = (game: Game, who = players) => { const next = allReady(game, who); return next.between ? allReady(next, who) : next }
const skip = (game: Game) => run(game, { type: 'host', action: 'skip' })

const BUILT: [Minigame, (game: Game) => unknown, RegExp][] = [
  ['gissa-tiden', game => game.timing, /två minuter/],
  ['sorteringskampen', game => game.sorting?.kind ? undefined : game.sorting, /Sortera/],
  ['ballongtavling', game => game.sorting?.kind === 'balloons' ? game.sorting : undefined, /ballong/i],
  ['reaktionsfoto', game => game.reaction, /bild/],
  ['saker-pa-det-muntligt', game => game.bet, /Säker på det/],
  ['bokstavsgroten', game => game.letters, /bokstäver/i],
  ['rita-gissa', game => game.drawing, /ritar/i],
  ['skridskolopp', game => game.race, /andra benet/],
  ['paketet', game => game.parcel, /paketet/i]
]

describe.each(BUILT)('%s i spelordningen', (id, state, about) => {
  it('förklaras i förberedelsen utan att namnge kommande minispel', () => {
    const shown = view(preparing(id), undefined, 1000).preparation!
    expect(shown.about).toMatch(about)
    // Paketets förklaring säger själv ”paketet”. Allt annat i vyn får inte namnge spelet.
    const mine = view(preparing(id), 'a', 1000)
    expect(JSON.stringify({ ...mine, preparation: { ...mine.preparation, about: '' } })).not.toContain(id)
  })

  it('startar på sin plats när alla är redo', () => {
    const game = ready(preparing(id))
    expect(state(game)).toBeDefined()
    expect(game.minigame).toBeUndefined()
    expect(view(game, undefined, 1000).preparation).toBeUndefined()
  })

  it('går att hoppa över, ger de tre minuterna efteråt och lämnas vid nästa plats', () => {
    let game = skip(ready(preparing(id)))
    expect(game.summary).toBe('outcome')
    // Förbi utfallet och resultatlistan (#760).
    game = skip(skip(game))
    expect(game.wait?.after).toBe(true)
    game = skip(game)
    for (const player of players) game = run(game, { type: 'done', player })
    game = run(game, { type: 'next', player: 'a' })
    expect(game.phase).toBe('round-3')
    expect(state(game)).toBeUndefined()
    expect(game.drawingMatch).toBeUndefined()
  })
})

// Julcharader bara en gång per spel (#902). Testgräns: startMinigame() på varje plats och view().
// Rita-gissa har ingen plats i Hela spelet (#1231).
const PLAYED: [Minigame, (game: Game) => unknown, RegExp][] = [['julcharader', game => game.minigame, /julfras/], ...BUILT.filter(([id]) => id !== 'rita-gissa')]
const crowd = (count: number) => Array.from({ length: count }, (_, i) => 's' + i)
/** Vad som spelas på plats 2–10, och förklaringen som visas före. Spelet går genom JSON, som vid en omstart. */
function evening(who: string[], order = drawOrder()) {
  const at = { now: 1000, online: who, wired: true }
  const started = { ...run(newGame(), { type: 'start', players: who }, at), order }
  return order.map((_, index) => {
    const place: Game = { ...started, phase: `round-${index + 2}` as Game['phase'], ready: [] }
    const about = view(JSON.parse(JSON.stringify(place)) as Game, undefined, 1000, undefined, who).preparation!.about
    const game = startMinigame(place, at)
    const found = PLAYED.filter(([, state]) => state(game))
    expect(found).toHaveLength(1)
    const [id, , text] = found[0]!
    expect(about).toMatch(text)
    return id
  })
}

// #968: berättaren beskriver julcharader bara före julcharader, och inget spel före de andra.
it('klippet före minispelet passar spelet på platsen', () => {
  const who = crowd(4)
  const at = { now: 1000, online: who, wired: true }
  const started = { ...run(newGame(), { type: 'start', players: who }, at), order: drawOrder() }
  const heard = started.order.map((_, index) => {
    const place: Game = { ...started, phase: `round-${index + 2}` as Game['phase'], ready: [] }
    const charadesHere = !!startMinigame(place, at).minigame
    expect(narration(place)).toBe(charadesHere ? 'berattare-minispel' : 'berattare-forbered')
    return charadesHere
  })
  expect(heard.filter(Boolean)).toHaveLength(1)
  const neutral = narrationManuscript()['berattare-forbered']!
  expect(neutral).not.toMatch(/julfras|utan ett enda ord|bildkort|ballong|boll|foto|bokstav/i)
  expect(existsSync(new URL('../../web/public/audio/berattare-forbered.mp3', import.meta.url))).toBe(true)
})

describe.each([2, 3, 4, 30])('ett spel med %i spelare', count => {
  const playable = PLAYED.map(([id]) => id).sort()
  const nights = () => Array.from({ length: 100 }, () => evening(crowd(count)))

  it('spelar julcharader på exakt en plats', () => {
    for (const night of nights()) expect(night.filter(id => id === 'julcharader')).toHaveLength(1)
  })

  it('utelämnar inget spel, och upprepar andra spel jämnt och aldrig två gånger i rad', () => {
    for (const night of nights()) {
      expect([...new Set(night)].sort()).toEqual(playable)
      for (const id of playable) expect(night.filter(other => other === id).length).toBeLessThanOrEqual(2)
      night.forEach((id, index) => expect(id).not.toBe(night[index - 1]))
    }
  })
})

it('en plats med Säker på det? Fysiskt spelar ett annat byggt minispel', () => {
  for (const [id, count] of [['saker-pa-det-fysiskt', 2], ['saker-pa-det-fysiskt', 30]] as const) {
    const order: Minigame[] = [id, ...drawOrder().filter(other => other !== id)]
    expect(evening(crowd(count), order)[0]).not.toBe('julcharader')
  }
})

it('det extra minispelet efter en final utan rätt svar är inte julcharader och inte samma som sist', () => {
  for (const count of [2, 4]) for (let i = 0; i < 100; i++) {
    const who = crowd(count)
    const at = { now: 1000, online: who, wired: true }
    const order: Minigame[] = drawOrder()
    const before = evening(who, order)[8]
    const closed: Game = { ...run(newGame(), { type: 'start', players: who }, at), order, phase: 'final', solved: [] }
    let game = closed
    for (const player of who) game = run(game, { type: 'done', player }, at)
    game = run(game, { type: 'next', player: who[0]! }, at)
    const played = evening(who, game.order!)[8]
    expect(played).not.toBe('julcharader')
    expect(played).not.toBe(before)
  }
})

it('utan inkoppling (testläget) spelas julcharader på alla platser', () => {
  const game = ready(preparing('gissa-tiden', players, false))
  expect(game.timing).toBeUndefined()
  expect(game.minigame).toMatchObject({ finished: false })
})

it('paus och Klar går inte medan Rita-gissa pågår', () => {
  const game = ready(preparing('rita-gissa'))
  expect(play(game, { type: 'done', player: 'a' }, context())).toBeUndefined()
  expect(play(game, { type: 'next', player: 'a' }, context())).toBeUndefined()
})

// Webbläsartesterna spelar julcharader överallt, även mot den driftsatta dev-miljön: TV:n säger till när den ansluter.
it.each([[{}, true], [{ baraCharader: true }, undefined]] as const)('servern kopplar in minispelen om inte TV:n ber om julcharader (%o)', async (extra, wired) => {
  const directory = mkdtempSync(join(tmpdir(), 'tomteland-inkoppling-'))
  const path = join(directory, 'spel.sqlite')
  const server = createServer(path, Date.now, { minigames: true })
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const clients: Socket[] = []
  const connect = (auth: object) => {
    const socket = io('http://127.0.0.1:' + (server.http.address() as AddressInfo).port, { auth: { token: randomUUID(), ...auth }, reconnection: false })
    clients.push(socket)
    return socket
  }
  const once = (socket: Socket, event: string) => new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
  try {
    const tv = connect(extra)
    const [id] = await once(tv.emit('create'), 'room') as [string]
    for (const phone of [connect({}), connect({})]) await once(phone.emit('join', id).emit('level', 'adult'), 'roster')
    const intro = new Promise<void>(resolve => { tv.on('game', game => { if (game.phase === 'intro') resolve() }) })
    tv.emit('start')
    await intro
    const store = localStore(path)
    const session = await store.find({ _id: String(id) }, new Date())
    store.close()
    expect(session?.game?.wired).toBe(wired)
  } finally {
    for (const socket of clients) socket.close()
    await server.io.close()
    rmSync(directory, { recursive: true, force: true })
  }
})

it.each(BUILT)('%s visar inte den förra julcharaden som ligger kvar från platsen innan', (id, state) => {
  const before = ready(preparing('julcharader'))
  const game = ready({ ...preparing(id), minigame: { ...before.minigame!, finished: true }, series: before.series })
  expect(state(game)).toBeDefined()
  expect(game.minigame).toBeUndefined()
  expect(game.series).toBeUndefined()
  expect(view(game, undefined, 1000).minigame).toBeUndefined()
})

// #916: ändras antalet spelare mellan två platser får samma minispel ändå inte komma två gånger i rad.
it('spelar aldrig samma minispel två platser i rad när antalet spelare går mellan fyra och tre', () => {
  const recorders = (played: Minigame[]) => Object.fromEntries(MINIGAMES.map(id =>
    [id, (game: Game) => { played.push(id); return { ...game } }]))
  const twice: string[] = []
  let seed = 1
  const draw = (size: number) => (seed = (seed * 48271) % 2147483647) % size
  for (let lot = 0; lot < 300; lot++) {
    const order = drawOrder(draw)
    for (const [before, after] of [[4, 3], [3, 4]] as const) {
      for (let place = 2; place < 10; place++) {
        const played: Minigame[] = []
        const at = (count: number) => ({ now: 1000, online: players.slice(0, count), wired: true })
        const game: Game = { ...newGame(), players, order, wired: true, phase: `round-${place}` as Game['phase'] }
        const first = startMinigame(game, at(before), recorders(played))
        const firstId = played[0] ?? 'julcharader'
        startMinigame({ ...first, phase: `round-${place + 1}` as Game['phase'] }, at(after), recorders(played))
        const secondId = played[firstId === 'julcharader' ? 0 : 1] ?? 'julcharader'
        if (firstId === secondId) twice.push(`${order.join()} plats ${place} ${before}→${after}: ${firstId}`)
      }
    }
  }
  expect(twice).toEqual([])
})
