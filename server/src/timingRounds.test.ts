import { expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { startTiming } from './timing.js'

// Testgräns (#1011): play() och view() med styrd klocka. Gissa tiden har sex omgångar, och en omgång är att alla gissar en gång.
const players = ['a', 'b', 'c']
const at = (now: number) => ({ now, online: players })
const run = (game: Game, command: Command, now: number) => {
  const next = play(game, command, at(now))
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
function begin() {
  let game = play(newGame(), { type: 'start', players })!
  for (const action of ['introdone', 'skip', 'skip', 'skip'] as const) game = run(game, { type: 'host', action }, 0)
  return startTiming(game, at(1000))!
}
const HOUR = 3600000
// En omgång: varje spelare stoppar efter angivet antal sekunder, null betyder att hen aldrig trycker. Omgång 2–6 börjar med Redo.
function round(game: Game, number: number, seconds: (number | null)[]): Game {
  const base = number * HOUR
  if (number > 1) for (const player of players) game = run(game, { type: 'redo', player }, base)
  const start = number === 1 ? 11000 : base + 10000
  game = run(game, { type: 'timeout' }, start)
  seconds.map((time, index) => ({ time, player: players[index]! })).filter(s => s.time !== null)
    .sort((a, b) => a.time! - b.time!).forEach(s => { game = run(game, { type: 'stop', player: s.player }, start + s.time! * 1000) })
  return seconds.includes(null) ? run(game, { type: 'timeout' }, start + 360000) : game
}
const rounds = (all: (number | null)[][], game = begin()) => all.reduce((next, seconds, index) => round(next, index + 1, seconds), game)
const five = (seconds: (number | null)[]) => Array.from({ length: 5 }, () => seconds)
const results = (game: Game) => view(game, undefined, 100 * HOUR).timing!.reveal!.results

it('efter en omgång visas tiderna, ingen betalas, och nästa omgång väntar på Redo från alla', () => {
  let game = rounds([[100, 120, 130]])
  expect(game.coins ?? {}).toEqual({})
  expect(view(game, undefined, HOUR).timing).toEqual({ stage: 'ready', round: 2, rounds: 6, stopped: [], redo: { missing: [1, 2, 3], open: true },
    reveal: { step: 0, results: [{ seat: 1, time: 100000 }, { seat: 2, time: 120000 }, { seat: 3, time: 130000 }] } })
  game = run(run(game, { type: 'redo', player: 'a' }, HOUR), { type: 'redo', player: 'b' }, HOUR)
  expect(view(game, undefined, HOUR).timing?.stage).toBe('ready')
  game = run(game, { type: 'redo', player: 'c' }, HOUR)
  // Förra omgångens tider ligger inte kvar under nedräkningen.
  expect(view(game, undefined, HOUR).timing).toEqual({ stage: 'countdown', countdown: 10000, round: 2, rounds: 6, stopped: [] })
})

it('avvikelserna summeras över sex omgångar, lägst totalt vinner, och potten delas en gång efter sista', () => {
  // a är närmast i sista omgången men sämst totalt. b är en sekund fel varje gång.
  let game = rounds(five([100, 121, 110]))
  expect(game.coins ?? {}).toEqual({})
  game = round(game, 6, [120, 121, 110])
  expect(results(game)).toEqual([
    { seat: 3, time: 110000, place: 2, amount: 45, total: 60000 },
    { seat: 1, time: 120000, place: 3, amount: 30, total: 100000 },
    { seat: 2, time: 121000, place: 1, amount: 75, total: 6000, winner: true }
  ])
  expect(game.coins).toEqual({ a: 30, b: 75, c: 45 })
  expect(view(game, undefined, 6 * HOUR + 200000)).toMatchObject({ summary: 'outcome', timing: { stage: 'done', round: 6 } })
})

it('en sen omgång räknas med full avvikelse men nollar inte spelet', () => {
  const game = rounds([[null, 120, 120], ...Array.from({ length: 5 }, () => [120, 100, 100])])
  expect(results(game).find(row => row.seat === 1)).toEqual({ seat: 1, time: 120000, place: 3, amount: 30, total: 240000 })
  expect(results(game).find(row => row.seat === 2)).toMatchObject({ total: 100000, place: 1, winner: true, shared: true })
})

it('den som är sen i varje omgång får inga tomtepengar och hamnar sist', () => {
  const game = rounds([...five([null, 120, 100]), [null, 120, 100]])
  expect(results(game).find(row => row.seat === 1)).toEqual({ seat: 1, time: 360000, place: 3, amount: 0, total: 1440000, late: true })
  expect(game.coins).toEqual({ b: 90, c: 60 })
})

it('den som passerat gränsen får besked på mobilen även när nästa omgång väntar', () => {
  const game = rounds([[null, 120, 120]])
  expect(view(game, 'a', HOUR).timing?.me).toEqual({ stopped: false, late: true, redo: true })
  expect(view(game, 'b', HOUR).timing?.me).toEqual({ stopped: false, redo: true })
})

it('delad förstaplats före sista omgången ger inget utslag, bara efter den sista, och utslaget är en enda omgång', () => {
  let game = rounds(five([110, 130, 100]))
  expect(view(game, undefined, 6 * HOUR).timing).not.toHaveProperty('replay')
  game = round(game, 6, [110, 130, 100])
  expect(view(game, undefined, 6 * HOUR + 140000).timing).toMatchObject({ stage: 'ready', replay: true, redo: { missing: [1, 2] } })
  expect(view(game, undefined, 6 * HOUR + 140000).timing).not.toHaveProperty('round')
  const open = 7 * HOUR
  game = run(run(game, { type: 'redo', player: 'a' }, open), { type: 'redo', player: 'b' }, open)
  game = run(run(game, { type: 'stop', player: 'a' }, open + 130000), { type: 'stop', player: 'b' }, open + 140000)
  expect(view(game, undefined, 100 * HOUR).timing?.stage).toBe('done')
  expect(game.coins).toEqual({ a: 72, b: 48, c: 30 })
})

it('hoppar värden över mitt i omgångarna delas ingenting ut', () => {
  const game = run(rounds([[100, 120, 130]]), { type: 'host', action: 'skip' }, HOUR)
  expect(game.coins ?? {}).toEqual({})
  expect(view(game, undefined, HOUR).timing).not.toHaveProperty('reveal')
  expect(view(game, undefined, HOUR).timing).not.toHaveProperty('redo')
})
