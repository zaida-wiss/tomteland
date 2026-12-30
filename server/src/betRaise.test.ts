import { expect, it } from 'vitest'
import { startBet } from './bet.js'
import { devJump } from './devJump.js'
import { newGame, view, type Command, type Game } from './engine.js'
import { confirmVote, play } from './testPlay.js'

// Testgräns (#1326): den som har satsat kan lägga på mer pengar tills klockan startar, via play() och view().
const players = ['a', 'b', 'c']
const at = (now: number) => ({ now, online: players, child: [] as string[] })
const run = (game: Game, command: Command, now = 1000) => {
  const next = play(game, command, at(now))
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
// Utmaningen lottas. Par 0 stoppas med Stopp; en som man gör hela tiden går inte att stoppa (#1342).
const start = (): Game => {
  const game = startBet(devJump(newGame(), players, 'charades-start', 1000)!, at(1000))!
  return { ...game, bet: { ...game.bet!, pair: 0 }, coins: { a: 0, b: 30, c: 30 } }
}
const wager = (player: string, amount: number) => ({ type: 'wager', player, pick: 'yes', amount }) as const
const raise = (player: string, amount: number) => ({ type: 'wager', player, pick: 'raise', amount }) as const
const me = (game: Game, player: string, now = 3000) => view(game, player, now).bet!.me

it('höjer insatsen på samma svar, och den höjda summan står på spel', () => {
  let game = run(start(), wager('b', 10))
  expect(me(game, 'b')).toMatchObject({ stake: { pick: 'yes', amount: 10 }, raise: [5, 10, 20] })
  game = run(game, raise('b', 10), 3000)
  expect(me(game, 'b')).toMatchObject({ stake: { pick: 'yes', amount: 20 }, raise: [5, 10] })
  game = run(game, { type: 'wager', player: 'c', pick: 'abstain', amount: 0 }, 3000)
  game = run(game, { type: 'begin', player: 'a' }, 4000)
  game = confirmVote(run(game, { type: 'stop', player: 'a' }, 6000), 6000, players)
  expect(game.coins!.b).toBe(50)
})

it('går att höja även när alla har satsat, tills klockan startar', () => {
  let game = run(run(start(), wager('b', 5)), { type: 'wager', player: 'c', pick: 'abstain', amount: 0 })
  expect(game.bet!.stage).toBe('ready')
  expect(me(game, 'b')).toMatchObject({ stake: { amount: 5 }, raise: [5, 10, 20] })
  game = run(game, raise('b', 20), 3000)
  expect(me(game, 'b')).toMatchObject({ stake: { amount: 25 }, raise: [5] })
  game = run(game, { type: 'begin', player: 'a' }, 4000)
  expect(play(game, raise('b', 5), at(6000))).toBeUndefined()
  expect(me(game, 'b')?.raise).toBeUndefined()
})

it('aldrig mer än man har, aldrig ett dubbeltryck och bara för den som har satsat', () => {
  const game = run(start(), wager('b', 20))
  expect(play(game, raise('b', 5), at(1500))).toBeUndefined()
  expect(play(game, raise('b', 20), at(3000))).toBeUndefined()
  expect(play(game, raise('b', 7), at(3000))).toBeUndefined()
  expect(play(game, raise('c', 5), at(3000))).toBeUndefined()
  expect(play(game, raise('a', 5), at(3000))).toBeUndefined()
  expect(me(game, 'b')).toMatchObject({ raise: [5, 10] })
  expect(me(run(game, raise('b', 10), 3000), 'b')).not.toHaveProperty('raise')
})
