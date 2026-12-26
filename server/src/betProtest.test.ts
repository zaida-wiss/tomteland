import { expect, it } from 'vitest'
import { PROTEST_TIME, startBet } from './bet.js'
import { ORAL_PAIRS } from './betChallenges.js'
import { devJump } from './devJump.js'
import { newGame, play, view, type Command, type Game } from './engine.js'

// Testgräns (#536): protest efter Stopp, via play() och view() med styrd klocka.
// Spelare a är på tur, b, c och d tittar.
const players = ['a', 'b', 'c', 'd']
const at = (now: number, online = players) => ({ now, online, child: [] as string[] })
const run = (game: Game, command: Command, now = 1000, online = players) => {
  const next = play(game, command, at(now, online))
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
const HALF_MINUTE = ORAL_PAIRS.findIndex(p => p.adult.text === 'Säg 6 sminkprodukter')
const phase = () => stopped().phase
const coins = (game: Game, player: string) => game.coins?.[player] ?? 0
const start = () => {
  const game = startBet(devJump(newGame(), players, 'charades-start', 1000)!, at(1000))!
  return { ...game, coins: { a: 0, b: 50, c: 50, d: 50 }, bet: { ...game.bet!, pair: HALF_MINUTE } }
}
// b satsar 10 på Nej, c och d avstår. a stoppar i tid vid 3000.
function stopped() {
  let game: Game = run(start(), { type: 'wager', player: 'b', pick: 'no', amount: 10 })
  for (const player of ['c', 'd']) game = run(game, { type: 'wager', player, pick: 'abstain', amount: 0 })
  return run(run(game, { type: 'begin', player: 'a' }, 2000), { type: 'stop', player: 'a' }, 3000)
}
const protest = (game: Game, player = 'b', now = 4000) => run(game, { type: 'protest', phase: game.phase, player }, now)
const vote = (game: Game, player: string, agree: boolean, now = 5000) => run(game, { type: 'vote', phase: game.phase, player, agree }, now)

it('ger de som tittade 10 sekunder att protestera, och betalar inte ut före det', () => {
  const game = stopped()
  expect(PROTEST_TIME).toBe(10000)
  expect(game.bet!.stage).toBe('protest')
  expect([coins(game, 'a'), coins(game, 'b')]).toEqual([0, 50])
  expect(view(game, 'b', 3000).bet!.me?.protest).toBe(true)
  expect(view(game, 'a', 3000).bet!.me?.protest).toBeFalsy()
  expect(view(game, undefined, 3000).bet).toMatchObject({ stage: 'protest', remaining: 10000 })
  expect(play(game, { type: 'protest', phase: phase(), player: 'a' }, at(4000))).toBeUndefined()
  expect(play(game, { type: 'timeout' }, at(12999))).toBeUndefined()
  const done = run(game, { type: 'timeout' }, 13000)
  expect(done.bet!.stage).toBe('result')
  expect([coins(done, 'a'), coins(done, 'b')]).toEqual([50, 40])
})

it('två av tre tittande håller med: utmaningen är inte klarad och Nej vinner vadet', () => {
  let game = protest(stopped())
  expect(game.bet!.stage).toBe('vote')
  expect(view(game, undefined, 4000).bet).toMatchObject({ stage: 'vote', votesLeft: 2 })
  expect(play(game, { type: 'timeout' }, at(600000))).toBeUndefined()
  game = vote(game, 'c', true)
  expect(game.bet!.stage).toBe('vote')
  game = vote(game, 'd', false)
  expect(game.bet!.stage).toBe('result')
  expect(view(game, undefined, 5000).bet).toMatchObject({ cleared: false, reward: 0 })
  expect([coins(game, 'a'), coins(game, 'b')]).toEqual([0, 60])
})

it('håller inte mer än hälften med är utmaningen klarad', () => {
  const game = vote(vote(protest(stopped()), 'c', false), 'd', false)
  expect(view(game, undefined, 5000).bet).toMatchObject({ cleared: true, reward: 50 })
  expect([coins(game, 'a'), coins(game, 'b')]).toEqual([50, 40])
})

it('den som gjorde utmaningen kan inte rösta, och ingen röstar två gånger', () => {
  const game = protest(stopped())
  for (const player of ['a', 'b']) expect(play(game, { type: 'vote', phase: game.phase, player, agree: true }, at(5000))).toBeUndefined()
})

it('väntar bara på de anslutna som tittade', () => {
  let game = protest(stopped())
  game = run(game, { type: 'vote', phase: game.phase, player: 'c', agree: true }, 5000, ['a', 'b', 'c'])
  expect(game.bet!.stage).toBe('result')
  expect(coins(game, 'b')).toBe(60)
})

it('visar inte vem som protesterade', () => {
  const game = protest(stopped())
  expect(JSON.stringify(view(game, undefined, 4000).bet)).not.toContain('agree')
  expect(view(game, 'c', 4000).bet!.me).toMatchObject({ vote: true })
  expect(view(game, 'b', 4000).bet!.me?.vote).toBeFalsy()
})

it('ger ingen protesttid när utmaningen inte klarades', () => {
  let game: Game = start()
  for (const player of ['b', 'c', 'd']) game = run(game, { type: 'wager', player, pick: 'abstain', amount: 0 })
  game = run(run(game, { type: 'begin', player: 'a' }, 2000), { type: 'timeout' }, 32000)
  expect(game.bet!.stage).toBe('result')
})
