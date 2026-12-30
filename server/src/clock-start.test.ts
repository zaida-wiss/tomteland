import { expect, it } from 'vitest'
import { startBet } from './bet.js'
import { ORAL_PAIRS } from './betChallenges.js'
import { devJump } from './devJump.js'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { startSorting, sortingCloses } from './sorting.js'
import { startTiming, timingCloses } from './timing.js'

// Testgräns (#1262): spelmotorns play() och view() med styrd klocka. Barnet är b. Barn startar sin egen klocka, vuxnas går igång själv.
const players = ['a', 'b', 'c']
const at = (now: number) => ({ now, online: players, child: ['b'] })
const run = (game: Game, command: Command, now: number) => {
  const next = play(game, command, at(now))
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
const lobby = () => devJump(newGame(), players, 'charades-start', 0)!

// Gissa tiden: nedräkning från 1000, gemensam start 11000.
const timing = () => run(startTiming(lobby(), at(1000))!, { type: 'timeout' }, 11000)

it('Gissa tiden: barnet har grön Start och tiden räknas från dess eget tryck, de vuxna startar av sig själva', () => {
  let game = timing()
  expect(view(game, 'a', 11000).timing?.me).toEqual({ stopped: false })
  expect(view(game, 'b', 11000).timing?.me).toEqual({ stopped: false, start: true })
  // Ett barn kan inte stoppa en klocka som inte går, och en vuxen har ingen Start.
  expect(play(game, { type: 'stop', player: 'b' }, at(12000))).toBeUndefined()
  expect(play(game, { type: 'begin', player: 'a' }, at(12000))).toBeUndefined()
  game = run(game, { type: 'begin', player: 'b' }, 15000)
  expect(view(game, 'b', 15000).timing?.me).toEqual({ stopped: false })
  expect(play(game, { type: 'begin', player: 'b' }, at(15500))).toBeUndefined()
  game = run(game, { type: 'stop', player: 'b' }, 135000)
  game = run(game, { type: 'stop', player: 'a' }, 132000)
  game = run(game, { type: 'stop', player: 'c' }, 140000)
  // b: exakt två minuter från sitt eget tryck och vinner. a: en sekund över.
  const rows = view(game, undefined, 140000).timing?.reveal?.results
  expect(rows?.find(row => row.seat === 2)).toMatchObject({ time: 120000, place: 1 })
  expect(rows?.find(row => row.seat === 1)).toMatchObject({ time: 121000, place: 2 })
})

it('Gissa tiden: trycker barnet aldrig Start går klockan igång tio sekunder efter de andra', () => {
  let game = timing()
  expect(timingCloses(game.timing!)).toBe(21000)
  game = run(game, { type: 'timeout' }, 21000)
  expect(view(game, 'b', 21000).timing?.me).toEqual({ stopped: false })
  expect(play(game, { type: 'begin', player: 'b' }, at(21000))).toBeUndefined()
  expect(timingCloses(game.timing!)).toBe(11000 + 360000)
  game = run(game, { type: 'stop', player: 'b' }, 141000)
  expect(game.timing!.stops).toHaveLength(1)
  game = run(game, { type: 'timeout' }, 11000 + 360000)
  expect(view(game, undefined, 371000).timing?.reveal?.results.find(row => row.seat === 2)).toMatchObject({ time: 120000, place: 1 })
})

it('Gissa tiden: barnet kan inte trycka Start före den gemensamma starten', () => {
  const game = startTiming(lobby(), at(1000))!
  expect(view(game, 'b', 1000).timing?.me).toEqual({ stopped: false, start: true })
  expect(play(game, { type: 'begin', player: 'b' }, at(10999))).toBeUndefined()
})

// Sorteringskampen och Ballongtävlingen: förberedelse 60 s, nedräkning 10 s, gemensam start 71000.
for (const kind of [undefined, 'balloons'] as const) {
  const sorting = () => run(startSorting(lobby(), at(1000), kind)!, { type: 'timeout' }, 71000)

  it(`${kind ?? 'sortering'}: barnets tid räknas från dess eget tryck på Start`, () => {
    let game = sorting()
    expect(view(game, 'a', 71000).sorting?.me).toEqual({ stopped: false, ms: 0 })
    expect(view(game, 'b', 71000).sorting?.me).toEqual({ stopped: false, start: true })
    expect(play(game, { type: 'stop', player: 'b' }, at(72000))).toBeUndefined()
    game = run(game, { type: 'begin', player: 'b' }, 75000)
    expect(view(game, 'b', 80000).sorting?.me).toEqual({ stopped: false, ms: 5000 })
    game = run(game, { type: 'stop', player: 'a' }, 101000)
    game = run(game, { type: 'stop', player: 'b' }, 104000)
    // b har minst tid fast trycket på Stopp kom senare, och står först.
    expect(view(game, undefined, 104000).sorting?.times?.slice(0, 2)).toEqual([{ seat: 2, stopped: true, ms: 29000 }, { seat: 1, stopped: true, ms: 30000 }])
    game = run(game, { type: 'stop', player: 'c' }, 110000)
    expect(view(game, undefined, 110000).sorting?.times?.[0]).toMatchObject({ seat: 2, ms: 29000 })
  })

  it(`${kind ?? 'sortering'}: trycker barnet aldrig Start går klockan igång efter tio sekunder`, () => {
    let game = sorting()
    expect(sortingCloses(game.sorting!)).toBe(81000)
    game = run(game, { type: 'timeout' }, 81000)
    expect(view(game, 'b', 83000).sorting?.me).toEqual({ stopped: false, ms: 2000 })
    expect(sortingCloses(game.sorting!)).toBe(71000 + 360000)
    game = run(game, { type: 'stop', player: 'b' }, 91000)
    expect(view(game, 'b', 91000).sorting?.me).toEqual({ stopped: true, ms: 10000 })
  })
}

// Säker på det?: satsningen stängs vid 2000, när de andra har avstått.
const HALF_MINUTE = ORAL_PAIRS.findIndex(p => p.adult.text === 'Säg 6 sminkprodukter')
function bet(child: string[]) {
  const context = (now: number) => ({ now, online: players, child })
  let game = startBet(lobby(), context(1000))!
  game = { ...game, bet: { ...game.bet!, pair: HALF_MINUTE } }
  for (const player of ['b', 'c']) game = play(game, { type: 'wager', player, pick: 'abstain', amount: 0 }, context(2000))!
  return { game, context }
}

it('Säker på det?: en vuxens klocka går igång av sig själv efter tio sekunders läsning, utan Start', () => {
  const { game, context } = bet([])
  expect(game.bet!.stage).toBe('ready')
  expect(view(game, 'a', 2000).bet).toMatchObject({ stage: 'ready', mine: true, startsIn: 10000 })
  expect(view(game, undefined, 5000).bet?.startsIn).toBe(7000)
  expect(play(game, { type: 'begin', player: 'a' }, context(3000))).toBeUndefined()
  expect(play(game, { type: 'timeout' }, context(11999))).toBeUndefined()
  const running = play(game, { type: 'timeout' }, context(12000))!
  expect(view(running, 'a', 12000).bet).toMatchObject({ stage: 'running', remaining: 30000 })
})

it('Säker på det?: barnet har grön Start, och klockan går igång efter trettio sekunder om ingen trycker', () => {
  const { game, context } = bet(['a'])
  expect(view(game, 'a', 2000).bet).toMatchObject({ stage: 'ready', mine: true, start: true })
  expect(view(game, undefined, 2000).bet?.startsIn).toBeUndefined()
  expect(play(game, { type: 'begin', player: 'a' }, context(3000))!.bet!.attempt!.startedAt).toBe(3000)
  expect(play(game, { type: 'timeout' }, context(31999))).toBeUndefined()
  expect(play(game, { type: 'timeout' }, context(32000))!.bet!.attempt!.startedAt).toBe(32000)
})
