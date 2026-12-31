import { describe, expect, it } from 'vitest'
import { AUCTION_ITEMS } from './auction.js'
import { newGame, view, type Command, type Game } from './engine.js'
import { play } from './testPlay.js'
import { narration } from './narration.js'
import { BOOM_TIME, ROUNDS, startParcel } from './parcel.js'

// #1014: paketet som sprängs (docs/specs/minispel/paketet.md).
// Testgräns: spelmotorns play() och view() med styrd klocka. Lotten om smällen styrs i startParcel().
const players = ['a', 'b', 'c']
const at = (now: number, online = players) => ({ now, online, auction: AUCTION_ITEMS })
const run = (game: Game, command: Command, now = 0, online = players) => {
  const next = play(game, command, at(now, online))
  if (!next) throw new Error('nekat: ' + JSON.stringify(command))
  return next
}

// Spelet startat ur menyn, med smällen 60 sekunder efter start.
function start(who = players): Game {
  let game = run(newGame(), { type: 'start', players: who, mode: 'mini' }, 0, who)
  game = run(game, { type: 'host', action: 'pick', minigame: 'paketet' }, 0, who)
  for (const player of who) game = run(game, { type: 'ready', phase: game.phase, player }, 0, who)
  return { ...game, parcel: { ...game.parcel!, bangAt: 60_000 } }
}
const pass = (game: Game, player: string, now: number, online = players) => run(game, { type: 'parcelpass', player }, now, online)
const timeout = (game: Game, now: number, online = players) => run(game, { type: 'timeout' }, now, online)
const tv = (game: Game, now: number) => view(game, undefined, now, undefined, players).parcel!
const points = (game: Game, now: number) => tv(game, now).players.map(p => p.points)

it('smällen lottas mellan 5 och 120 sekunder', () => {
  expect(startParcel(players, 1000, () => 0).bangAt).toBe(6000)
  expect(startParcel(players, 1000, size => size - 1).bangAt).toBe(121_000)
})

it('alla redo startar första omgången hos tomten längst till vänster', () => {
  expect(ROUNDS).toBe(3)
  const game = start()
  expect(game.parcel).toMatchObject({ round: 1, holder: 'a', stage: 'playing', players })
  expect(tv(game, 0)).toMatchObject({ round: 1, rounds: ROUNDS, stage: 'playing', holder: 1 })
  expect(narration(game)).toBe('berattare-paketet')
})

it('paketet går från vänster till höger och runt, och bara den som håller kan skicka', () => {
  let game = start()
  expect(play(game, { type: 'parcelpass', player: 'b' }, at(1000))).toBeUndefined()
  game = pass(game, 'a', 1000)
  expect(game.parcel!.holder).toBe('b')
  game = pass(pass(game, 'b', 2000), 'c', 3000)
  expect(game.parcel!.holder).toBe('a')
})

it('den som håller får ett poäng i sekunden', () => {
  let game = start()
  expect(points(game, 3999)).toEqual([3, 0, 0])
  game = pass(game, 'a', 3999)
  expect(points(game, 6999)).toEqual([3, 3, 0])
  // Delar av sekunder räknas ihop inom omgången.
  game = pass(pass(game, 'b', 6999), 'c', 7000)
  expect(points(game, 7001)).toEqual([4, 3, 0])
})

it('den som paketet smäller för får noll poäng för hela omgången, och nästa omgång börjar hos tomten efter', () => {
  let game = pass(pass(start(), 'a', 10_000), 'b', 30_000)
  game = pass(pass(game, 'c', 40_000), 'a', 45_000)
  expect(play(game, { type: 'timeout' }, at(59_999))).toBeUndefined()
  game = timeout(game, 60_000)
  // a höll 15 s, b höll 35 s (smällde), c höll 10 s.
  expect(tv(game, 60_000)).toMatchObject({ stage: 'boom', holder: 2, round: 1 })
  expect(tv(game, 60_000).players.map(p => [p.points, p.total, p.soot])).toEqual([[15, 15, false], [0, 0, true], [10, 10, false]])
  expect(play(game, { type: 'parcelpass', player: 'b' }, at(61_000))).toBeUndefined()
  expect(play(game, { type: 'timeout' }, at(60_000 + BOOM_TIME - 1))).toBeUndefined()
  game = timeout(game, 60_000 + BOOM_TIME)
  expect(game.parcel).toMatchObject({ round: 2, holder: 'c', stage: 'playing' })
  expect(tv(game, 60_000 + BOOM_TIME).players.map(p => [p.points, p.total, p.soot])).toEqual([[0, 15, false], [0, 0, false], [0, 10, false]])
})

it('efter tre omgångar delas poängen ut som tomtepengar och resultatlistan kommer', () => {
  let game = start()
  let now = 0
  for (let round = 1; round <= ROUNDS; round++) {
    expect(game.parcel!.round).toBe(round)
    // Lotten byts mot en känd tid, så att varje omgång går likadant.
    const from = game.parcel!.since
    game = { ...game, parcel: { ...game.parcel!, bangAt: from + 60_000 } }
    now = from + 10_000
    game = pass(game, game.parcel!.holder, now)
    now = game.parcel!.bangAt
    game = timeout(game, now)
    now += BOOM_TIME
    game = timeout(game, now)
  }
  expect(game.parcel!.stage).toBe('done')
  const rows = tv(game, now).players
  // Varje omgång: den första höll i tio sekunder, den andra smällde.
  expect(rows.reduce((sum, row) => sum + row.total, 0)).toBe(ROUNDS * 10)
  // Varje minispel i Bara minispel börjar med 100 var (#1021).
  // Flest sekunder ger 80, de andra i förhållande till det (#1242).
  const best = Math.max(...rows.map(row => row.total))
  const earned = rows.map(row => Math.round(80 * row.total / best))
  expect(Object.values(game.coins!).reduce((sum, value) => sum + value, 0)).toBe(players.length * 100 + earned.reduce((sum, value) => sum + value, 0))
  expect(game.summary).toBe('outcome')
  for (const player of players) game = run(game, { type: 'done', player }, now)
  expect(view(game, undefined, now, undefined, players).result?.rows.map(row => row.earned)).toEqual(earned)
  for (const player of players) game = run(game, { type: 'done', player }, now)
  expect(game.menu).toBe(true)
  expect(game.parcel).toBeUndefined()
})

it('tiden till smällen lämnar aldrig servern', () => {
  const game = { ...start(), parcel: { ...start().parcel!, bangAt: 87_654 } }
  for (const player of [undefined, ...players]) {
    const seen = JSON.stringify(view(game, player, 1234, undefined, players))
    for (const secret of ['bangAt', '87654', '86420']) expect(seen).not.toContain(secret)
  }
})

it('mobilen vet om den håller paketet', () => {
  const game = start()
  expect(view(game, 'a', 0, undefined, players).parcel!.mine).toBe(true)
  expect(view(game, 'b', 0, undefined, players).parcel!.mine).toBe(false)
})

describe('avbrott', () => {
  it('tappar den som håller anslutningen går paketet vidare', () => {
    const game = run(start(), { type: 'sync' }, 2000, ['b', 'c'])
    expect(game.parcel!.holder).toBe('b')
    expect(points(game, 2000)).toEqual([2, 0, 0])
  })

  it('lämnar den som håller går paketet vidare, och med en kvar slutar spelet', () => {
    let game = run(start(), { type: 'leave', player: 'a' }, 2000)
    expect(game.parcel).toMatchObject({ holder: 'b', players: ['b', 'c'] })
    game = run(game, { type: 'leave', player: 'c' }, 3000)
    expect(game.parcel!.stage).toBe('done')
  })

  it('spelet går inte att pausa, men när TV:n tappas står klockan stilla', () => {
    let game = start()
    expect(play(game, { type: 'host', action: 'pause' }, at(1000))).toBeUndefined()
    game = run(game, { type: 'drop' }, 10_000)
    expect(game.paused).toBe(true)
    expect(points(game, 30_000)).toEqual([10, 0, 0])
    expect(play(game, { type: 'timeout' }, at(90_000))).toBeUndefined()
    game = run(game, { type: 'host', action: 'resume' }, 40_000)
    expect(game.parcel!.bangAt).toBe(90_000)
    expect(points(game, 40_000)).toEqual([10, 0, 0])
  })

  it('TV:ns hoppa över avslutar med poängen från avslutade omgångar', () => {
    let game = pass(start(), 'a', 10_000)
    game = timeout(game, 60_000)
    game = timeout(game, 60_000 + BOOM_TIME)
    game = run(game, { type: 'host', action: 'skip' }, 90_000)
    expect(game.parcel!.stage).toBe('done')
    expect(game.coins).toEqual({ a: 180, b: 100, c: 100 })
  })
})
