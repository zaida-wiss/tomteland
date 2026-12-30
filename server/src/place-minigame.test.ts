import { describe, expect, it } from 'vitest'
import { AUCTION_ITEMS } from './auction.js'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { drawPlaces, MINIGAMES, startMinigame } from './playOrder.js'

// Ägaren 2026-12-30 (#1231, #1284, #1285): varje plats har sitt eget minispel. Testgräns: play() och view().
const FIXED: Record<string, string> = {
  'gamla biblioteket': 'bokstavsgroten', skogsstigen: 'saker-pa-det-muntligt', verkstaden: 'sorteringskampen',
  'frusna sjön': 'skridskolopp', kyrkan: 'reaktionsfoto', bastun: 'gissa-tiden', pepparkaksbageriet: 'ballongtavling',
  stallet: 'julcharader', julpostkontoret: 'paketet'
}
const crowd = (count: number) => Array.from({ length: count }, (_, i) => 's' + i)
const at = (players: string[], now = 1000) => ({ now, online: players, wired: true, auction: AUCTION_ITEMS })
const run = (game: Game, command: Command, players: string[], now = 1000) => {
  const next = play(game, command, at(players, now))
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
const start = (players: string[]) => run(newGame(), { type: 'start', players }, players)
const skip = (game: Game, players: string[]) => run(game, { type: 'host', action: 'skip' }, players)
const ready = (game: Game, players: string[], now = 1000) =>
  players.reduce((g, player) => run(g, { type: 'ready', phase: g.phase, player }, players, now), game)
/** ”Snart minispel” på platsen, i runda `round`. */
function arrive(place: string, players: string[], round = 2) {
  let game = start(players)
  const index = game.places!.indexOf(place)
  const places = [...game.places!]
  const order = [...game.order!]
  ;[places[round - 2], places[index]] = [places[index]!, places[round - 2]!]
  ;[order[round - 2], order[index]] = [order[index]!, order[round - 2]!]
  game = { ...game, places, order }
  game = ready(run(game, { type: 'host', action: 'introdone' }, players), players)
  // Förbi Would you rather, resultatlistan, vad som har hänt och auktionen.
  for (let i = 0; i < 4; i++) game = skip(game, players)
  return { ...game, phase: `round-${round}` as Game['phase'] }
}

describe('fast minispel per plats', () => {
  it('varje plats har sitt minispel, oavsett i vilken ordning platserna kommer', () => {
    const seen = new Set<string>()
    for (let i = 0; i < 50; i++) {
      const game = start(['a', 'b'])
      expect(game.order).toEqual(game.places!.map(place => FIXED[place]))
      seen.add(game.places![0]!)
    }
    expect(seen.size).toBeGreaterThan(1)
  })

  it('Rita-gissa och hinderbanan finns bara i Bara minispel', () => {
    expect([...MINIGAMES].sort()).toEqual(Object.values(FIXED).sort())
  })

  it.each(['frusna sjön', 'julpostkontoret'])('%s presenteras och startar först när alla är redo, i Hela spelet', place => {
    const players = crowd(4)
    const game = arrive(place, players)
    const seen = view(game, undefined, 1000)
    expect(seen.place).toBe(place)
    expect(seen.preparation?.about).toMatch(place === 'frusna sjön' ? /ben/ : /paketet/i)
    expect(seen.race ?? seen.parcel).toBeUndefined()
    const playing = ready(game, players)
    expect(place === 'frusna sjön' ? playing.race : playing.parcel).toBeDefined()
    expect(playing.minigame).toBeUndefined()
  })

  it.each([2, 5, 30])('alla nio platser spelar sitt eget spel med %i spelare', count => {
    const players = crowd(count)
    const game = start(players)
    const key: Record<string, keyof Game> = { bokstavsgroten: 'letters', 'saker-pa-det-muntligt': 'bet', sorteringskampen: 'sorting',
      skridskolopp: 'race', reaktionsfoto: 'reaction', 'gissa-tiden': 'timing', ballongtavling: 'sorting', julcharader: 'minigame', paketet: 'parcel' }
    game.places!.forEach((place, index) => {
      const started = startMinigame({ ...game, wired: true, phase: `round-${index + 2}` as Game['phase'] }, at(players))
      expect(started[key[FIXED[place]!]!], place).toBeDefined()
    })
  })

  it('färre än två anslutna: loppet och paketet byts mot ett annat spel', () => {
    const players = crowd(4)
    for (const place of ['frusna sjön', 'julpostkontoret']) {
      const played = startMinigame(arrive(place, players), at(['s0']))
      expect(played.race ?? played.parcel).toBeUndefined()
    }
  })
})

/** Går klockan och trycker Redo tills minispelet är slut av sig själv. */
function finish(from: Game, players: string[]) {
  let game = from
  let now = 1000
  for (let i = 0; i < 2000 && !game.summary; i++) {
    if (game.between) { game = ready(game, players, now); continue }
    now += 5000
    game = play(game, { type: 'timeout' }, at(players, now)) ?? game
  }
  return game
}

describe.each([['frusna sjön', 2], ['frusna sjön', 30], ['julpostkontoret', 2], ['julpostkontoret', 30]] as const)('%s med %i spelare', (place, count) => {
  const players = crowd(count)

  it('tar slut av sig själv och visar utfall, poäng och detektivstugan', () => {
    let game = finish(ready(arrive(place, players), players), players)
    expect(game.summary).toBe('outcome')
    expect(game.race?.finished ?? game.parcel?.stage === 'done').toBe(true)
    game = skip(game, players)
    const rows = view(game, undefined, 1000).result!.rows
    expect(rows).toHaveLength(count)
    for (const row of rows) expect(row.total).toBeGreaterThanOrEqual(row.earned)
    game = skip(game, players)
    expect(game.wait).toMatchObject({ after: true })
  })

  it('går att hoppa över från TV:n', () => {
    let game = ready(arrive(place, players), players)
    // Före loppet ställer alla in mobilen och trycker Redo en gång till (#1159).
    if (game.between) game = ready(game, players)
    game = skip(game, players)
    expect(game.summary).toBe('outcome')
  })
})

it('paketet ger tomtepengar som räknas i resultatet', () => {
  const players = crowd(3)
  const playing = ready(arrive('julpostkontoret', players), players)
  // Den första håller en stund och skickar vidare innan det kan smälla.
  const game = finish(run(playing, { type: 'parcelpass', player: 's0' }, players, 4000), players)
  expect(Object.values(game.earned ?? {}).reduce((sum, coins) => sum + coins, 0)).toBeGreaterThan(0)
})

it.each(['frusna sjön', 'julpostkontoret'])('gissningarna öppnas när det sjätte minispelet är %s och det är slut', place => {
  const players = crowd(3)
  const game = arrive(place, players, 7)
  expect(view({ ...game, phase: 'round-6' }, 's0', 1000).guessOpen).toBe(false)
  const ended = finish(ready({ ...arrive(place, players, 6) }, players), players)
  expect(view(ended, 's0', 1000).guessOpen).toBe(true)
})

it('platsordningen lottas fortfarande av samma blandare', () => {
  expect(drawPlaces(['a', 'b'], size => size - 1)).toEqual(['b', 'a'])
})

// Ägaren 2026-12-30 (#1285): ”de poängen man har samlat ihop under spelets gång som ska vara med i poänglistan.”
it('julpostkontoret: sekunderna summeras över rundorna och avgör poängen i resultatlistan', () => {
  const players = crowd(3)
  let game = ready(arrive('julpostkontoret', players), players)
  const before = { ...game.coins }
  let now = 1000
  const expected: Record<string, number> = {}
  const rounds: number[] = []
  while (game.parcel!.stage !== 'done') {
    rounds.push(game.parcel!.round)
    const first = game.parcel!.holder
    game = { ...game, parcel: { ...game.parcel!, bangAt: game.parcel!.since + 60_000 } }
    now = game.parcel!.since + 12_000
    game = run(game, { type: 'parcelpass', player: first }, players, now)
    const second = game.parcel!.holder
    now = game.parcel!.bangAt
    game = run(game, { type: 'timeout' }, players, now)
    // Den första höll i tolv sekunder. Den andra smällde det för och får noll för rundan.
    expected[first] = (expected[first] ?? 0) + 12
    expect(game.parcel!.totals[second] ?? 0).toBe(expected[second] ?? 0)
    now = game.parcel!.until!
    game = run(game, { type: 'timeout' }, players, now)
    if (game.between) game = ready(game, players, now)
  }
  expect(rounds).toEqual([1, 2, 3])
  game = skip(game, players)
  const rows = view(game, undefined, now).result!.rows
  // Flest sekunder ger 80, de andra i förhållande till det (#1242).
  const best = Math.max(...Object.values(expected))
  players.forEach((player, index) => {
    const points = Math.round(80 * (expected[player] ?? 0) / best)
    const row = rows.find(each => each.seat === index + 1)!
    expect(row.earned, player).toBe(points)
    expect(row.total, player).toBe((before[player] ?? 0) + points)
  })
})
