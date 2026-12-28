import { describe, expect, it } from 'vitest'
import { AUCTION_ITEMS } from './auction.js'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { confirmVote } from './testPlay.js'

// #1075: Redo inför varje runda. Testgräns: spelmotorns play() och view() med styrd klocka.
const players = ['a', 'b', 'c']
const at = (now: number, online = players) => ({ now, online, auction: AUCTION_ITEMS, draw: () => 0 })
const run = (game: Game, command: Command, now = 0, online = players) => {
  const next = play(game, command, at(now, online))
  if (!next) throw new Error('nekat: ' + JSON.stringify(command))
  return next
}
function start(minigame: string, who = players) {
  let game = run(newGame(), { type: 'start', players: who, mode: 'mini' }, 0, who)
  game = run(game, { type: 'host', action: 'pick', minigame } as Command, 0, who)
  for (const player of who) game = run(game, { type: 'ready', phase: game.phase, player }, 0, who)
  return game
}
const redo = (game: Game, now: number, who = players) =>
  who.reduce((next, player) => run(next, { type: 'ready', phase: next.phase, player }, now), game)
const tv = (game: Game, now: number) => view(game, undefined, now, undefined, players)

// Paketet: första omgången smäller, visas, och sedan väntar den andra.
function parcelRoundTwo() {
  const first = start('paketet')
  const boom = run({ ...first, parcel: { ...first.parcel!, bangAt: 1000 } }, { type: 'timeout' }, 1000)
  return run(boom, { type: 'timeout' }, boom.parcel!.until!)
}

describe('redo inför varje runda', () => {
  it('nästa omgång väntar på Redo, ingen klocka går och bara Redo visas', () => {
    const game = parcelRoundTwo()
    expect(tv(game, 20000).preparation).toMatchObject({ round: 2, rounds: 3, missing: [1, 2, 3] })
    expect(tv(game, 20000).parcel).toBeUndefined()
    expect(view(game, 'a', 20000).preparation).toMatchObject({ ready: false })
    expect(play(game, { type: 'timeout' }, at(999999))).toBeUndefined()
    expect(play(game, { type: 'parcelpass', player: game.parcel!.holder }, at(20000))).toBeUndefined()
  })

  it('när alla har tryckt börjar klockan från det ögonblicket', () => {
    const waiting = parcelRoundTwo()
    const fuse = waiting.parcel!.bangAt - waiting.parcel!.since
    let game = redo(waiting, 500_000, ['a', 'b'])
    expect(tv(game, 500_000).preparation?.missing).toEqual([3])
    game = redo(game, 600_000, ['c'])
    expect(tv(game, 600_000).preparation).toBeUndefined()
    expect(game.parcel).toMatchObject({ round: 2, since: 600_000, bangAt: 600_000 + fuse })
  })

  it('TV:n kan hoppa över väntan', () => {
    const game = run(parcelRoundTwo(), { type: 'host', action: 'skip', step: 'preparation' }, 500_000)
    expect(game.ready).toBeUndefined()
    expect(game.parcel).toMatchObject({ round: 2, since: 500_000 })
  })

  it('den som lämnar väntas inte in', () => {
    let game = redo(parcelRoundTwo(), 500_000, ['a', 'b'])
    game = run(game, { type: 'leave', player: 'c' }, 500_000)
    expect(tv(game, 500_000).preparation).toBeUndefined()
  })

  it('skridskoåkningen väntar på dem som åker i heatet, och kameran finns kvar', () => {
    const who = ['a', 'b', 'c', 'd', 'e', 'f']
    let game = start('skridskor', who)
    const riders = game.skating!.heats[0]!
    const watcher = who.find(p => !riders.includes(p))!
    expect(view(game, undefined, 0, undefined, who).preparation).toMatchObject({ round: 1, rounds: 6, missing: riders.map(p => who.indexOf(p) + 1).sort() })
    expect(view(game, riders[0], 0, undefined, who).skating?.me).toBeDefined()
    expect(view(game, watcher, 0, undefined, who).preparation).toMatchObject({ watching: true })
    expect(play(game, { type: 'skate', moves: [{ player: riders[0]!, move: 'push', at: 99999 }] }, at(99999, who))).toBeUndefined()
    expect(play(game, { type: 'timeout' }, at(99999, who))).toBeUndefined()
    for (const player of riders) game = run(game, { type: 'ready', phase: game.phase, player }, 100_000, who)
    expect(game.ready).toBeUndefined()
    expect(game.skating!.start).toBeGreaterThan(100_000)
  })

  it('julcharaderna väntar på Redo efter resultatet, och klockan börjar sedan', () => {
    const first = start('julcharader')
    const clock = first.minigame!.deadline
    let game = run(first, { type: 'timeout' }, clock)
    for (const player of players) game = run(game, { type: 'done', player }, clock)
    expect(tv(game, clock).preparation).toMatchObject({ round: 2, rounds: 6 })
    expect(tv(game, clock).minigame).toBeUndefined()
    game = redo(game, 900_000)
    expect(game.minigame!.deadline).toBe(900_000 + clock)
  })

  it('Säker på det väntar på Redo inför nästa tur', () => {
    let game = start('saker-pa-det-muntligt')
    const bet = game.bet!
    for (const player of players.filter(p => p !== bet.queue[0])) game = run(game, { type: 'wager', player, pick: 'abstain', amount: 0 } as Command)
    game = run(game, { type: 'begin', player: bet.queue[0]! } as Command)
    // Tiden tar slut, och de andra röstar (#1095).
    game = confirmVote(play(game, { type: 'timeout' }, at(200_000))!, 200_000, players)
    for (let now = 200_000; !game.ready && now < 2_000_000; now += 100_000) game = play(game, { type: 'timeout' }, at(now)) ?? game
    expect(tv(game, 2_000_000).preparation).toMatchObject({ round: 2, rounds: 6 })
    expect(tv(game, 2_000_000).bet).toBeUndefined()
  })
})
