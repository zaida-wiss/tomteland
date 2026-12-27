import { expect, it } from 'vitest'
import { PROTEST_TIME, startBet, type Bet } from './bet.js'
import { ORAL_PAIRS } from './betChallenges.js'
import { devJump } from './devJump.js'
import { newGame, play, view, type Command, type Game } from './engine.js'

// Testgräns (#537): utmaningar i lag från sju spelare, via play() och view() med styrd klocka.
const seven = ['a', 'b', 'c', 'd', 'e', 'f', 'g']
const at = (now: number, players: string[], child: string[] = []) => ({ now, online: players, child })
const run = (game: Game, command: Command, players = seven, child: string[] = [], now = 1000) => {
  const next = play(game, command, at(now, players, child))
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
const begin = (players: string[], child: string[] = []) => {
  const game = startBet(devJump(newGame(), players, 'charades-start', 1000)!, at(1000, players, child))!
  return { game, bet: game.bet! }
}
// Lagen byggs i testet, så att ledare och medlemmar är kända.
const withTeams = (game: Game, groups: string[][], children: string[] = []): Game => {
  const bet: Bet = { ...game.bet!, groups, queue: groups.map(group => group[0]!), children, pair: ORAL_PAIRS.findIndex(p => p.adult.text === 'Säg 6 sminkprodukter') }
  return { ...game, bet }
}
const TEAMS = [['a', 'b'], ['c'], ['d'], ['e'], ['f'], ['g']]
const readyTeams = (children: string[] = []) => {
  let game = withTeams(begin(seven).game, TEAMS, children)
  for (const player of ['c', 'd', 'e', 'f', 'g']) game = run(game, { type: 'wager', player, pick: 'abstain', amount: 0 })
  return game
}
const coins = (game: Game, player: string) => game.coins?.[player] ?? 0

it('från sju spelare görs utmaningen i högst sex lag, så lika stora som möjligt, och varje spelare är med i ett lag', () => {
  for (let i = 0; i < 20; i++) {
    const { bet } = begin(seven)
    expect(bet.groups).toBeDefined()
    const groups = bet.groups!
    expect(groups.length).toBeLessThanOrEqual(6)
    const sizes = groups.map(group => group.length)
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1)
    expect(groups.flat().sort()).toEqual([...seven].sort())
    expect(bet.queue).toEqual(groups.map(group => group[0]))
  }
})

it('ger inga lag vid sex spelare eller färre, och då är allt som förut', () => {
  const six = ['a', 'b', 'c', 'd', 'e', 'f']
  const { bet } = begin(six)
  expect(bet.groups).toBeUndefined()
  expect(bet.queue).toEqual(six)
})

it('ger alla i laget som klarar utmaningen 50 tomtepengar var, och ingen annan', () => {
  let game = readyTeams()
  game = run(game, { type: 'begin', player: 'a' }, seven, [], 2000)
  game = run(game, { type: 'stop', player: 'a' }, seven, [], 3000)
  game = run(game, { type: 'timeout' }, seven, [], 3000 + PROTEST_TIME)
  expect(['a', 'b'].map(p => coins(game, p))).toEqual([50, 50])
  expect(['c', 'd', 'e', 'f', 'g'].map(p => coins(game, p))).toEqual([0, 0, 0, 0, 0])
})

it('ger inget till laget när utmaningen inte klaras', () => {
  let game = readyTeams()
  game = run(game, { type: 'begin', player: 'a' }, seven, [], 2000)
  game = run(game, { type: 'timeout' }, seven, [], 2000 + 30000)
  expect(coins(game, 'a') + coins(game, 'b')).toBe(0)
})

it('lagets ledare byts när den som gör utmaningen lämnar, och det är samma lag som fortsätter', () => {
  let game = readyTeams()
  game = run(game, { type: 'begin', player: 'a' }, seven, [], 2000)
  game = run(game, { type: 'leave', player: 'a' }, seven.filter(p => p !== 'a'), [], 3000)
  expect(game.bet!.queue[0]).toBe('b')
  expect(game.bet!.groups![0]).toEqual(['a', 'b'])
})

it('går till nästa lag när utmaningen är avgjord', () => {
  let game = readyTeams()
  game = run(game, { type: 'begin', player: 'a' }, seven, [], 2000)
  game = run(game, { type: 'stop', player: 'a' }, seven, [], 3000)
  game = run(game, { type: 'timeout' }, seven, [], 3000 + PROTEST_TIME)
  game = run(game, { type: 'timeout' }, seven, [], 3000 + PROTEST_TIME + 6000)
  expect(game.bet!.queue[0]).toBe('c')
})

it('låter inte någon i laget som gör utmaningen slå vad, men andra lag får', () => {
  const game = { ...withTeams(begin(seven).game, TEAMS), coins: { a: 10, b: 10, c: 10 } }
  expect(play(game, { type: 'wager', player: 'b', pick: 'yes', amount: 5 }, at(1000, seven))).toBeUndefined()
  expect(play(game, { type: 'wager', player: 'a', pick: 'yes', amount: 5 }, at(1000, seven))).toBeUndefined()
  expect(play(game, { type: 'wager', player: 'c', pick: 'yes', amount: 5 }, at(1000, seven))).toBeDefined()
})

it('visar lagen på TV:n, och varje mobil visar vilket lag man är med i', () => {
  const game = readyTeams()
  const tv = view(game, undefined, 1000).bet!
  expect(tv.teams).toEqual([[1, 2], [3], [4], [5], [6], [7]])
  expect(tv.team).toBe(1)
  expect(view(game, 'b', 1000).bet).toMatchObject({ team: 1, mine: false })
  expect(view(game, 'g', 1000).bet).toMatchObject({ team: 6, mine: false })
})

it('ger laget barnversionen när den som gör utmaningen är ett barn', () => {
  const game = readyTeams(['a'])
  expect(view(game, undefined, 1000).bet!.challenge!.text).toBe(ORAL_PAIRS[game.bet!.pair]!.child.text)
})

it('ger vuxenversionen när den som gör utmaningen är vuxen, även om någon i laget är barn', () => {
  const game = readyTeams(['b'])
  expect(view(game, undefined, 1000).bet!.challenge!.text).toBe(ORAL_PAIRS[game.bet!.pair]!.adult.text)
})
