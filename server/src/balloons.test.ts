import { expect, it } from 'vitest'
import { devJump } from './devJump.js'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { narration } from './narration.js'
import { startSorting } from './sorting.js'

// Testgräns (#525): spelmotorns play() och view() med styrd klocka, samma som i Sorteringskampen. Start vid 71000.
const players = ['a', 'b', 'c']
const START = 71000
const run = (game: Game, command: Command, now: number) => {
  const next = play(game, command, { now, online: players })
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}

function running() {
  let game = play(newGame(), { type: 'start', players })!
  game = run(game, { type: 'host', action: 'introdone' }, 0)
  game = run(game, { type: 'host', action: 'skip' }, 0)
  game = run(game, { type: 'host', action: 'skip' }, 0)
  game = run(game, { type: 'host', action: 'skip' }, 0)
  game = startSorting(game, { now: 1000, online: players }, 'balloons')!
  return run(game, { type: 'timeout' }, START)
}

it('ballongtävlingen startas, två spelare stoppar och den snabbaste får första plats', () => {
  let game = run(running(), { type: 'stop', player: 'b' }, 91000)
  game = run(game, { type: 'stop', player: 'a' }, 101000)
  expect(game.sorting?.stops.map(stop => stop.player)).toEqual(['b', 'a'])
  expect(view(game, undefined, 101000).sorting).toMatchObject({ kind: 'balloons', stage: 'running',
    times: [{ seat: 2, stopped: true, ms: 20000 }, { seat: 1, stopped: true, ms: 30000 }, { seat: 3 }] })
  expect(view(game, 'a', 101000).sorting).toEqual({ kind: 'balloons', stage: 'running', size: 3, me: { stopped: true, ms: 30000 } })
  expect(narration(game)).toBeUndefined()
})

it('utvecklingsläget hoppar till ballongtävlingen, där förberedelsen har börjat', () => {
  const game = devJump(newGame(), players, 'balloons', 1000)!
  expect(view(game, undefined, 1000).sorting).toMatchObject({ kind: 'balloons', stage: 'preparation', remaining: 60000 })
})

// #1218: Ballongtävlingen går också på tid, och följer Sorteringskampen.
it('ger poäng efter tiden, och 0 till den som inte blev klar', () => {
  let game = run(running(), { type: 'stop', player: 'b' }, 91000)
  game = run(game, { type: 'timeout' }, START + 360000)
  expect(game.coins).toEqual({ b: 77 })
})
