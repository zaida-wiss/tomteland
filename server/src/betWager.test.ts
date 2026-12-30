import { expect, it } from 'vitest'
import { startBet } from './bet.js'
import { ORAL_PAIRS } from './betChallenges.js'
import { devJump } from './devJump.js'
import { confirmVote, play } from './testPlay.js'
import { newGame, view, type Command, type Game } from './engine.js'

// Testgräns (#535): satsning på Ja eller Nej innan klockan startar, via play() och view() med styrd klocka.
// Spelare a är på tur, b och c tittar. Ingen är barn, så utmaningen är vuxenversionen.
const players = ['a', 'b', 'c']
const at = (now: number, online = players) => ({ now, online, child: [] as string[] })
const run = (game: Game, command: Command, now = 1000) => {
  const next = play(game, command, at(now))
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
// Stopp i tid vid `now`, och de andra röstar att den klarades (#1095).
const stopped = (game: Game, now = 3000) => confirmVote(run(game, { type: 'stop', player: 'a' }, now), now, players)
// Tiden tar slut, och de andra röstar att den inte klarades.
const timedOut = (game: Game) => confirmVote(run(game, { type: 'timeout' }, 2000 + 30000), 32000, players)
const HALF_MINUTE = ORAL_PAIRS.findIndex(p => p.adult.text === 'Säg 6 sminkprodukter')
const start = (coins: Record<string, number> = { a: 0, b: 50, c: 50 }) => {
  const game = startBet(devJump(newGame(), players, 'charades-start', 1000)!, at(1000))!
  return { ...game, coins, bet: { ...game.bet!, pair: HALF_MINUTE } }
}
const tv = (game: Game, now = 1000) => view(game, undefined, now).bet!
const mine = (game: Game, player: string, now = 1000) => view(game, player, now).bet!
const coins = (game: Game, player: string) => game.coins?.[player] ?? 0

// #1013, ägaren 2026-12-27: ingen tidsgräns på satsningen. Att satsa eller avstå är att vara redo.
it('öppnar satsningen innan klockan och håller den öppen utan tidsgräns', () => {
  const game = start()
  expect(game.bet!.stage).toBe('betting')
  expect(tv(game, 600000)).not.toHaveProperty('remaining')
  expect(play(game, { type: 'timeout' }, at(600000))).toBeUndefined()
  expect(play(game, { type: 'begin', player: 'a' }, at(2000))).toBeUndefined()
})

it('visar utmaningen för dem som får satsa, men inte för den på tur eller TV:n förrän alla har satsat', () => {
  let game: Game = start()
  expect(mine(game, 'b').challenge).toMatchObject({ text: 'Säg 6 sminkprodukter' })
  expect(mine(game, 'a')).not.toHaveProperty('challenge')
  expect(tv(game)).not.toHaveProperty('challenge')
  game = run(game, { type: 'wager', player: 'b', pick: 'yes', amount: 10 })
  expect(mine(game, 'a')).not.toHaveProperty('challenge')
  game = run(game, { type: 'wager', player: 'c', pick: 'abstain', amount: 0 })
  expect(mine(game, 'a').challenge).toMatchObject({ text: 'Säg 6 sminkprodukter' })
  expect(tv(game).challenge).toMatchObject({ text: 'Säg 6 sminkprodukter' })
})

it('säger på TV:n vilka som inte har satsat eller avstått, aldrig på mobilen', () => {
  const game = start()
  expect(tv(game).missing).toEqual([2, 3])
  expect(tv(run(game, { type: 'wager', player: 'b', pick: 'yes', amount: 5 })).missing).toEqual([3])
  expect(mine(game, 'b')).not.toHaveProperty('missing')
})

it('ger de som tittar på en satsning, men inte den som är på tur', () => {
  const game = start()
  expect(run(game, { type: 'wager', player: 'b', pick: 'yes', amount: 10 }).bet!.wagers).toEqual([{ player: 'b', pick: 'yes', amount: 10 }])
  expect(play(game, { type: 'wager', player: 'a', pick: 'yes', amount: 10 }, at(1000))).toBeUndefined()
})

it('går till klockan när alla anslutna har satsat eller avstått', () => {
  let game = run(start(), { type: 'wager', player: 'b', pick: 'yes', amount: 10 })
  expect(game.bet!.stage).toBe('betting')
  game = run(game, { type: 'wager', player: 'c', pick: 'abstain', amount: 0 })
  expect(game.bet!.stage).toBe('ready')
  expect(tv(game)).toMatchObject({ stage: 'ready' })
})

it('väntar inte på den som inte är ansluten', () => {
  const game = play(start(), { type: 'wager', player: 'b', pick: 'abstain', amount: 0 }, at(1000, ['a', 'b']))!
  expect(game.bet!.stage).toBe('ready')
})

it('kan inte satsa mer än man har, och bara 5, 10 eller 20', () => {
  const game = start({ a: 0, b: 9, c: 50 })
  expect(play(game, { type: 'wager', player: 'b', pick: 'yes', amount: 10 }, at(1000))).toBeUndefined()
  expect(play(game, { type: 'wager', player: 'b', pick: 'yes', amount: 7 }, at(1000))).toBeUndefined()
  expect(play(game, { type: 'wager', player: 'b', pick: 'yes', amount: 0 }, at(1000))).toBeUndefined()
  expect(play(game, { type: 'wager', player: 'b', pick: 'maybe' as 'yes', amount: 5 }, at(1000))).toBeUndefined()
  expect(run(game, { type: 'wager', player: 'b', pick: 'yes', amount: 5 }).bet!.wagers).toHaveLength(1)
})

it('bara en gång per utmaning', () => {
  const once = run(start(), { type: 'wager', player: 'b', pick: 'yes', amount: 5 })
  expect(play(once, { type: 'wager', player: 'b', pick: 'no', amount: 20 }, at(1000))).toBeUndefined()
  expect(play(once, { type: 'wager', player: 'b', pick: 'abstain', amount: 0 }, at(1000))).toBeUndefined()
})

it('ger den som satsar 10 på Ja 10 mer efter en klarad utmaning och 10 mindre efter en misslyckad', () => {
  let game = run(start(), { type: 'wager', player: 'b', pick: 'yes', amount: 10 })
  game = run(game, { type: 'wager', player: 'c', pick: 'abstain', amount: 0 })
  const cleared = stopped(run(game, { type: 'begin', player: 'a' }, 2000))
  expect(coins(cleared, 'b')).toBe(60)
  expect(coins(cleared, 'c')).toBe(50)

  const failed = timedOut(run(game, { type: 'begin', player: 'a' }, 2000))
  expect(coins(failed, 'b')).toBe(40)
})

it('ger Nej rätt när utmaningen inte klaras, och inget för den som avstår', () => {
  let game = run(start(), { type: 'wager', player: 'b', pick: 'no', amount: 20 })
  game = run(game, { type: 'wager', player: 'c', pick: 'abstain', amount: 0 })
  const failed = timedOut(run(game, { type: 'begin', player: 'a' }, 2000))
  expect(coins(failed, 'b')).toBe(70)
  expect(coins(failed, 'c')).toBe(50)
})

it('avgör varje satsning en gång', () => {
  let game = run(start(), { type: 'wager', player: 'b', pick: 'yes', amount: 10 })
  game = run(game, { type: 'wager', player: 'c', pick: 'abstain', amount: 0 })
  const done = stopped(run(game, { type: 'begin', player: 'a' }, 2000))
  expect(play(done, { type: 'stop', player: 'a' }, at(3500))).toBeUndefined()
  expect(coins(run(done, { type: 'timeout' }, 3000 + 6000), 'b')).toBe(60)
})

it('visar satsningen bara i den egna vyn tills den är avgjord, och TV:n inte förrän då', () => {
  let game = run(start(), { type: 'wager', player: 'b', pick: 'yes', amount: 10 })
  expect(mine(game, 'b').me).toMatchObject({ stake: { pick: 'yes', amount: 10 }, balance: 50 })
  expect(mine(game, 'c').me?.stake).toBeUndefined()
  expect(mine(game, 'a').me?.stake).toBeUndefined()
  expect(JSON.stringify(tv(game))).not.toMatch(/yes|wagers|"pick"/)
  expect(JSON.stringify(mine(game, 'c'))).not.toMatch(/yes|"pick"|"amount":10/)
  game = run(game, { type: 'wager', player: 'c', pick: 'no', amount: 5 })
  expect(JSON.stringify(tv(game))).not.toMatch(/yes|wagers|"pick"/)
  game = stopped(run(game, { type: 'begin', player: 'a' }, 2000))
  expect(tv(game, 3000).wagers).toEqual([{ seat: 2, pick: 'yes', amount: 10, won: true }, { seat: 3, pick: 'no', amount: 5, won: false }])
  expect(mine(game, 'b', 3000).me).toMatchObject({ won: true })
})

it('avbryts utmaningen får alla tillbaka sin insats', () => {
  let game = run(start(), { type: 'wager', player: 'b', pick: 'yes', amount: 20 })
  game = run(game, { type: 'host', action: 'skip' })
  expect(coins(game, 'b')).toBe(50)
  expect(game.bet!.finished).toBe(true)
})

it('avbryts utmaningen när den som är på tur lämnar så får satsningarna ingen effekt', () => {
  let game = run(start(), { type: 'wager', player: 'b', pick: 'yes', amount: 20 })
  game = run(game, { type: 'wager', player: 'c', pick: 'abstain', amount: 0 })
  game = run(run(game, { type: 'begin', player: 'a' }, 2000), { type: 'leave', player: 'a' }, 3000)
  expect(coins(game, 'b')).toBe(50)
})

it('säger till på den egna mobilen om man får satsa, och inte efter att man satsat', () => {
  const game = start()
  expect(mine(game, 'a').me).toMatchObject({ may: false, balance: 0 })
  expect(mine(game, 'b').me).toMatchObject({ may: true, balance: 50 })
  const wagered = run(game, { type: 'wager', player: 'b', pick: 'yes', amount: 5 })
  expect(mine(wagered, 'b').me).toMatchObject({ may: false })
})
