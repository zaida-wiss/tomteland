import { expect, it } from 'vitest'
import { PROTEST_TIME, startBet } from './bet.js'
import { devJump } from './devJump.js'
import { newGame, type Command, type Game } from './engine.js'
import { play } from './testPlay.js'
import { TRAITS } from './wyr.js'

// Testgräns (#1011, ägaren 2026-12-27): Säker på det? har sex omgångar, en persons eller lags tur var.
const all = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
const run = (game: Game, command: Command, online: string[], now: number) => {
  const next = play(game, command, { now, online, child: [] })
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
const begin = (players: string[], traits?: Game['traits']) => {
  const game = { ...devJump(newGame(), players, 'charades-start', 1000)!, traits }
  return startBet(game, { now: 1000, online: players })!
}
// Spelar en tur: alla som får satsa avstår, klockan startar, tiden går ut och resultatet visas klart.
function playTurn(game: Game, players: string[], now: number): Game {
  const actor = game.bet!.queue[0]!
  const team = game.bet!.groups?.find(group => group.includes(actor)) ?? [actor]
  expect(game.bet!.stage).toBe('betting')
  let next = game
  for (const player of players.filter(p => !team.includes(p) && !game.left.includes(p))) {
    next = run(next, { type: 'wager', player, pick: 'abstain', amount: 0 }, players, now)
  }
  next = run(next, { type: 'begin', player: actor }, players, now)
  next = run(next, { type: 'timeout' }, players, now + 200000)
  if (next.bet!.stage === 'protest') next = run(next, { type: 'timeout' }, players, now + 200000 + PROTEST_TIME)
  return run(next, { type: 'timeout' }, players, now + 300000)
}
function playAll(game: Game, players: string[]) {
  const actors: string[] = []
  const pairs: number[] = []
  for (let turn = 0; !game.bet!.finished; turn++) {
    actors.push(game.bet!.queue[0]!)
    pairs.push(game.bet!.pair)
    game = playTurn(game, players, 1000 + turn * 400000)
  }
  return { actors: actors.join(''), pairs, game }
}

it.each([[2, 'ababab'], [3, 'abcabc'], [4, 'abcdab'], [5, 'abcdea'], [6, 'abcdef']])('med %i spelare turas de om i fast ordning i sex omgångar', (count, order) => {
  const players = all.slice(0, count)
  const { actors, pairs, game } = playAll(begin(players), players)
  expect(actors).toBe(order)
  expect(new Set(pairs).size).toBe(6)
  expect(game.summary).toBe('outcome')
})

it.each([7, 8])('med %i spelare får vart och ett av de sex lagen en omgång', count => {
  const players = all.slice(0, count)
  const start = begin(players)
  const leaders = start.bet!.groups!.map(group => group[0]).join('')
  expect(playAll(start, players).actors).toBe(leaders)
})

it('ger de extra omgångarna först till dem som gärna står i centrum, från fyra spelare', () => {
  const still = TRAITS.map(trait => trait === 'Extraversion' ? 0 : 1)
  const players = all.slice(0, 4)
  expect(playAll(begin(players, { a: still }), players).actors).toBe('abcdbc')
})

it('har kvar sex omgångar när någon lämnar', () => {
  const players = all.slice(0, 3)
  let game = playTurn(begin(players), players, 1000)
  game = run(game, { type: 'leave', player: 'b' }, players, 500000)
  expect(playAll(game, ['a', 'c']).actors).toHaveLength(5)
})

it('ger ingen ensam kvarvarande spelare extra omgångar', () => {
  const players = all.slice(0, 2)
  const game = run(begin(players), { type: 'leave', player: 'a' }, players, 2000)
  expect(game.bet!.queue).toEqual(['b'])
})
