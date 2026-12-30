import { expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { startBet } from './bet.js'
import { betManuscript, ORAL_PAIRS } from './betChallenges.js'
import { devJump } from './devJump.js'
import { newGame, view, type Command, type Game } from './engine.js'
import { confirmVote, play } from './testPlay.js'

// Testgräns (#534): Säker på det? Muntligt i spelet, via play() och view() med styrd klocka. Barnet är b.
const players = ['a', 'b', 'c']
const at = (now: number) => ({ now, online: players, child: ['b'] })
const run = (game: Game, command: Command, now = 1000) => {
  const next = play(game, command, at(now))
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
// Efter varje utmaning röstar de andra (#1095) innan något betalas.
const paid = (game: Game, decidedAt: number) => confirmVote(game, decidedAt, players)
// Satsningen (#535) öppnar innan klockan. De som tittar avstår, så att klockan kan starta.
const open = (game: Game, now = 1000) => game.bet?.stage !== 'betting' ? game
  : players.filter(p => p !== game.bet!.queue[0]).reduce((next, player) => run(next, { type: 'wager', player, pick: 'abstain', amount: 0 }, now), game)
const start = () => open(startBet(devJump(newGame(), players, 'charades-start', 1000)!, at(1000))!)
const HALF_MINUTE = ORAL_PAIRS.findIndex(p => p.adult.text === 'Säg 6 sminkprodukter')
const HOLD = ORAL_PAIRS.findIndex(p => p.adult.text.startsWith('Prata ensam i 1 minut'))
const SONG = ORAL_PAIRS.findIndex(p => p.adult.text.includes('mjau'))
const withPair = (game: Game, pair: number): Game => ({ ...game, bet: { ...game.bet!, pair } })
const begun = (pair = HALF_MINUTE, now = 2000) => run(withPair(start(), pair), { type: 'begin', player: 'a' }, now)
const tv = (game: Game, now = 1000) => view(game, undefined, now).bet!
const coins = (game: Game, player = 'a') => game.coins?.[player] ?? 0

it('har samma muntliga utmaningar och tider som specen', () => {
  const doc = readFileSync(new URL('../../docs/specs/minispel/SKA_VI_SLA_VAD_UTMANINGAR.md', import.meta.url), 'utf8')
  const oral = doc.split('## Muntligt')[1]!.split('## Fysiskt')[0]!
  const seconds = (cell: string) => cell === 'ingen klocka' ? null : Number(cell.replace(' s', ''))
  const rows = oral.split('\n').filter(line => /^\| \d/.test(line)).map(line => line.split('|').map(c => c.trim()))
  expect(rows).toHaveLength(47)
  expect(ORAL_PAIRS.map(p => [p.adult.text, p.adult.seconds, p.child.text, p.child.seconds]))
    .toEqual(rows.map(r => [r[2], seconds(r[3]!), r[4], seconds(r[5]!)]))
})

it('ger den första på tur ett par i sin version, på TV:n och den egna mobilen', () => {
  const game = withPair(start(), HALF_MINUTE)
  const challenge = { text: 'Säg 6 sminkprodukter', seconds: 30, hold: false, clip: 'saker-1-vuxen' }
  expect(tv(game)).toEqual({ stage: 'ready', actor: 1, challenge, startsIn: 10000 })
  expect(view(game, 'a', 1000).bet).toEqual({ stage: 'ready', actor: 1, challenge, startsIn: 10000, mine: true })
  expect(view(game, 'b').bet).toEqual({ stage: 'ready', actor: 1, mine: false })
})

it('ger ett barn barnversionen', () => {
  const game = run(withPair(start(), HALF_MINUTE), { type: 'leave', player: 'a' })
  expect(tv(game).actor).toBe(2)
  // #1013: b är på tur, och under satsningen ser bara de som får satsa utmaningen.
  const seen = view(withPair(game, HALF_MINUTE), 'c').bet!.challenge!
  expect(seen.text).toBe('Säg 5 saker man har i badrummet')
  expect(betManuscript()[seen.clip!]).toBe('Säg 5 saker man har i badrummet')
})

it('ger 40 tomtepengar (80 på två turer, #1242) för Stopp före tidens slut, en gång', () => {
  const game = paid(run(begun(), { type: 'stop', player: 'a' }, 2000 + 29999), 31999)
  expect(coins(game)).toBe(40)
  expect(tv(game, 31999)).toMatchObject({ stage: 'result', actor: 1, cleared: true, reward: 40 })
  expect(play(game, { type: 'stop', player: 'a' }, at(31999))).toBeUndefined()
})

it('ger 0 för Stopp efter tidens slut', () => {
  const game = paid(run(begun(), { type: 'stop', player: 'a' }, 2000 + 30000), 32000)
  expect(coins(game)).toBe(0)
  expect(tv(game)).toMatchObject({ stage: 'result', cleared: false, reward: 0 })
})

it('startar klockan bara för den som är på tur, och räknar inte ett dubbeltryck som Stopp', () => {
  const ready = withPair(start(), HALF_MINUTE)
  expect(play(ready, { type: 'begin', player: 'b' }, at(2000))).toBeUndefined()
  expect(play(ready, { type: 'stop', player: 'a' }, at(2000))).toBeUndefined()
  const game = begun()
  expect(tv(game, 12000)).toMatchObject({ stage: 'running', remaining: 20000 })
  expect(play(game, { type: 'begin', player: 'a' }, at(3000))).toBeUndefined()
  expect(play(game, { type: 'stop', player: 'a' }, at(2500))).toBeUndefined()
  expect(play(game, { type: 'stop', player: 'b' }, at(12000))).toBeUndefined()
})

it('avslutar när tiden tar slut, och går sedan vidare till nästa i tur', () => {
  let game = begun()
  expect(play(game, { type: 'timeout' }, at(31999))).toBeUndefined()
  game = paid(run(game, { type: 'timeout' }, 32000), 32000)
  expect(tv(game)).toMatchObject({ stage: 'result', cleared: false })
  expect(play(game, { type: 'timeout' }, at(32000 + 5999))).toBeUndefined()
  game = run(game, { type: 'timeout' }, 32000 + 6000)
  expect(tv(game)).toMatchObject({ stage: 'betting', actor: 2 })
})

// #1011, ägaren 2026-12-27: sex omgångar (ersätter en utmaning var).
it('turas om i sex omgångar, utan samma par två gånger, och öppnar sedan väntetiden', () => {
  let game = start()
  let now = 1000
  for (const player of [...players, ...players]) {
    game = open(game, now)
    game = run(game, { type: 'begin', player }, now += 1000)
    game = run(game, { type: 'host', action: 'pause' }, now)
    game = run(game, { type: 'host', action: 'resume' }, now)
    game = run(game, { type: 'timeout' }, now += 200000)
    game = paid(game, now)
    expect(play(game, { type: 'done', player: 'a' }, at(now))).toBeUndefined()
    game = run(game, { type: 'timeout' }, now += 6000)
  }
  expect(new Set(game.bet!.used).size).toBe(6)
  expect(tv(game)).toEqual({ stage: 'done' })
  expect(game.summary).toBe('outcome')
  // Förbi utfallet och resultatlistan (#760).
  game = run(run(game, { type: 'host', action: 'skip' }, now), { type: 'host', action: 'skip' }, now)
  expect(game.wait).toMatchObject({ after: true })
})

it('har Jag missade i stället för Stopp när man gör något hela tiden', () => {
  const game = begun(HOLD)
  expect(play(game, { type: 'stop', player: 'a' }, at(12000))).toBeUndefined()
  expect(coins(paid(run(game, { type: 'missed', player: 'a' }, 12000), 12000))).toBe(0)
  expect(coins(paid(run(game, { type: 'timeout' }, 62000), 62000))).toBe(40)
  expect(play(begun(), { type: 'missed', player: 'a' }, at(12000))).toBeUndefined()
})

it('visar ingen klocka för sånger, och avslutar dem efter två minuter', () => {
  const game = begun(SONG)
  expect(tv(game, 12000)).toEqual({ stage: 'running', actor: 1, challenge: { text: ORAL_PAIRS[SONG]!.adult.text, seconds: null, hold: false, clip: `saker-${SONG + 1}-vuxen` } })
  expect(play(game, { type: 'timeout' }, at(2000 + 119999))).toBeUndefined()
  expect(tv(paid(run(game, { type: 'timeout' }, 122000), 122000))).toMatchObject({ cleared: false })
  expect(coins(paid(run(game, { type: 'stop', player: 'a' }, 100000), 100000))).toBe(40)
})

it('låter spelledaren byta par innan klockan har startat, men inte efter', () => {
  const ready = start()
  const swapped = run(ready, { type: 'host', action: 'swap' })
  expect(swapped.bet!.pair).not.toBe(ready.bet!.pair)
  expect(swapped.bet!.used).toEqual([ready.bet!.pair, swapped.bet!.pair])
  expect(play(begun(), { type: 'host', action: 'swap' }, at(3000))).toBeUndefined()
})

it('går vidare när den som är på tur lämnar eller tas bort', () => {
  expect(tv(run(begun(), { type: 'leave', player: 'a' }))).toMatchObject({ stage: 'betting', actor: 2 })
  expect(tv(run(start(), { type: 'host', action: 'remove', seat: 1 }))).toMatchObject({ actor: 2 })
  const later = run(start(), { type: 'leave', player: 'b' })
  expect(tv(later).actor).toBe(1)
  expect(tv(run(run(later, { type: 'leave', player: 'a' }), { type: 'leave', player: 'c' }))).toEqual({ stage: 'done' })
})

it('fryser klockan under paus', () => {
  let game = run(begun(), { type: 'host', action: 'pause' }, 12000)
  expect(play(game, { type: 'stop', player: 'a' }, at(13000))).toBeUndefined()
  expect(tv(game, 90000).remaining).toBe(20000)
  game = run(game, { type: 'host', action: 'resume' }, 100000)
  expect(tv(game, 100000).remaining).toBe(20000)
  expect(coins(paid(run(game, { type: 'stop', player: 'a' }, 119999), 119999))).toBe(40)
})

it('kan hoppas över av spelledaren', () => {
  let game = run(begun(), { type: 'host', action: 'skip' }, 5000)
  expect(tv(game)).toEqual({ stage: 'done' })
  expect(game.summary).toBe('outcome')
  // Förbi utfallet och resultatlistan (#760).
  game = run(run(game, { type: 'host', action: 'skip' }, 5000), { type: 'host', action: 'skip' }, 5000)
  expect(game.wait).toMatchObject({ after: true })
})

it('nås från utvecklingsvyn med barnversionen för den som valt barn', () => {
  const game = devJump(newGame(), players, 'bet', 1000, ['a'])!
  expect(tv(game)).toMatchObject({ stage: 'betting', actor: 1 })
  // #1013: under satsningen ser bara de som får satsa utmaningen.
  expect(view(game, 'b').bet!.challenge?.text).toBe(ORAL_PAIRS[game.bet!.pair]!.child.text)
})

it('tinar klockan även när en väntande spelare lämnar så att pausen upphör', () => {
  const four = ['a', 'b', 'c', 'd']
  const step = (game: Game, command: Command, now: number) => play(game, command, { now, online: four })!
  let game = startBet(devJump(newGame(), four, 'charades-start', 1000)!, { now: 1000, online: four })!
  game = ['b', 'c', 'd'].reduce((next, player) => step(next, { type: 'wager', player, pick: 'abstain', amount: 0 }, 1000), game)
  game = step(withPair(game, HALF_MINUTE), { type: 'begin', player: 'a' }, 2000)
  game = step(game, { type: 'host', action: 'pause' }, 12000)
  game = step(step(game, { type: 'resume', player: 'b' }, 50000), { type: 'resume', player: 'c' }, 50000)
  game = step(game, { type: 'leave', player: 'd' }, 100000)
  expect(game.paused).toBe(false)
  expect(game.bet!.frozenAt).toBeUndefined()
  expect(tv(game, 100000).remaining).toBe(20000)
})

it('låter en frånkopplad spelare vänta till sist när turen går vidare', () => {
  const offline = (now: number) => ({ now, online: ['a', 'c'], child: [] })
  const game = paid(run(begun(), { type: 'stop', player: 'a' }, 12000), 12000)
  const next = play(game, { type: 'timeout' }, offline(12000 + 6000))!
  expect(tv(next).actor).toBe(3)
  expect(next.bet!.queue).toEqual(['c', 'a', 'c', 'b', 'b'])
})
