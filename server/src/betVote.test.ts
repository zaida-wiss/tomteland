import { expect, it } from 'vitest'
import { startBet } from './bet.js'
import { ORAL_PAIRS } from './betChallenges.js'
import { devJump } from './devJump.js'
import { newGame, view, type Command, type Game } from './engine.js'
import { play } from './testPlay.js'

// Testgräns (#1095): efter varje utmaning röstar alla andra om den klarades, via play() och view() med styrd klocka.
// Spelare a är på tur, b, c och d tittar.
// #1242: en klarad utmaning ger 80 delat på antalet turer man har.
// Med fyra spelare har a två av sex turer: 40.
const players = ['a', 'b', 'c', 'd']
const at = (now: number, online = players) => ({ now, online, child: [] as string[] })
const run = (game: Game, command: Command, now = 1000, online = players) => {
  const next = play(game, command, at(now, online))
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
const HALF_MINUTE = ORAL_PAIRS.findIndex(p => p.adult.text === 'Säg 6 sminkprodukter')
const coins = (game: Game, player: string) => game.coins?.[player] ?? 0
const start = () => {
  const game = startBet(devJump(newGame(), players, 'charades-start', 1000)!, at(1000))!
  return { ...game, coins: { a: 0, b: 50, c: 50, d: 50 }, bet: { ...game.bet!, pair: HALF_MINUTE } }
}
// b satsar 10 på Nej, c och d avstår, och a startar klockan vid 2000.
function running() {
  let game: Game = run(start(), { type: 'wager', player: 'b', pick: 'no', amount: 10 })
  for (const player of ['c', 'd']) game = run(game, { type: 'wager', player, pick: 'abstain', amount: 0 })
  return run(game, { type: 'begin', player: 'a' }, 2000)
}
const stopped = () => run(running(), { type: 'stop', player: 'a' }, 3000)
const timedOut = () => run(running(), { type: 'timeout' }, 32000)
const vote = (game: Game, player: string, cleared: boolean, now = 40000, online = players) =>
  run(game, { type: 'vote', phase: game.phase, player, cleared }, now, online)

it('öppnar omröstningen efter Stopp, utan tidsgräns, och betalar inte ut före den', () => {
  const game = stopped()
  expect(game.bet!.stage).toBe('vote')
  expect([coins(game, 'a'), coins(game, 'b')]).toEqual([0, 50])
  expect(view(game, undefined, 3000).bet).toMatchObject({ stage: 'vote', votesLeft: 3 })
  expect(view(game, undefined, 3000).bet!.cleared).toBeUndefined()
  for (const player of ['b', 'c', 'd']) expect(view(game, player, 3000).bet!.me).toMatchObject({ vote: true })
  expect(view(game, 'a', 3000).bet!.me?.vote).toBeFalsy()
  expect(play(game, { type: 'timeout' }, at(600000))).toBeUndefined()
})

it('majoriteten säger inte klarad: ingen belöning, och Nej vinner vadet', () => {
  let game = vote(vote(stopped(), 'b', false), 'c', false)
  expect(game.bet!.stage).toBe('vote')
  game = vote(game, 'd', true)
  expect(game.bet!.stage).toBe('result')
  expect(view(game, undefined, 40000).bet).toMatchObject({ cleared: false, reward: 0 })
  expect([coins(game, 'a'), coins(game, 'b')]).toEqual([0, 60])
})

it('majoriteten säger klarad: belöning, och Nej förlorar vadet', () => {
  const game = vote(vote(vote(stopped(), 'b', false), 'c', true), 'd', true)
  expect(view(game, undefined, 40000).bet).toMatchObject({ cleared: true, reward: 40 })
  expect([coins(game, 'a'), coins(game, 'b')]).toEqual([40, 40])
})

it('lika många röster räknas som klarad', () => {
  let game = vote(stopped(), 'b', false, 40000, ['a', 'b', 'c'])
  game = vote(game, 'c', true, 40000, ['a', 'b', 'c'])
  expect(view(game, undefined, 40000).bet).toMatchObject({ cleared: true, reward: 40 })
})

it('den som gjorde utmaningen kan inte rösta, och ingen röstar två gånger', () => {
  const game = vote(stopped(), 'b', true)
  for (const player of ['a', 'b']) expect(play(game, { type: 'vote', phase: game.phase, player, cleared: true }, at(40000))).toBeUndefined()
})

it('väntar bara på de anslutna som tittade', () => {
  const online = ['a', 'b', 'c']
  const game = vote(vote(stopped(), 'b', false, 40000, online), 'c', false, 40000, online)
  expect(game.bet!.stage).toBe('result')
  expect(coins(game, 'b')).toBe(60)
})

it('visar inte hur någon har röstat, och säger vem som redan har gjort det bara till den själv', () => {
  const game = vote(stopped(), 'b', false)
  expect(JSON.stringify(view(game, undefined, 40000).bet)).not.toContain('votes":')
  expect(view(game, undefined, 40000).bet!.votesLeft).toBe(2)
  expect(view(game, 'b', 40000).bet!.me).toMatchObject({ voted: true })
  expect(view(game, 'b', 40000).bet!.me?.vote).toBeFalsy()
  expect(view(game, 'c', 40000).bet!.me).toMatchObject({ vote: true })
  expect(view(game, 'a', 40000).bet!.me?.voted).toBeFalsy()
})

it('röstar också när tiden har tagit slut, och majoriteten avgör', () => {
  let game = timedOut()
  expect(game.bet!.stage).toBe('vote')
  for (const player of ['b', 'c', 'd']) game = vote(game, player, true)
  expect(view(game, undefined, 40000).bet).toMatchObject({ cleared: true, reward: 40 })
  expect([coins(game, 'a'), coins(game, 'b')]).toEqual([40, 40])
})

it('utan någon som tittar gäller utfallet som förut', () => {
  const alone = (game: Game) => run(game, { type: 'stop', player: 'a' }, 3000, ['a'])
  const game = alone(running())
  expect(game.bet!.stage).toBe('result')
  expect([coins(game, 'a'), coins(game, 'b')]).toEqual([40, 40])
  const late = run(running(), { type: 'timeout' }, 32000, ['a'])
  expect(late.bet!.stage).toBe('result')
  expect(coins(late, 'a')).toBe(0)
})
