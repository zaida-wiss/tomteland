import { describe, expect, it } from 'vitest'
import { AUCTION_ITEMS } from './auction.js'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { MENU } from './mini.js'
import { MINIGAMES } from './playOrder.js'

// #1223: auktionen och detektivstugan får aldrig komma mitt i ett minispel eller mellan dess omgångar.
// Testgräns: play() och view(). Varje minispel spelas igenom omgång för omgång, utan TV:ns hoppa över.
// Fler än sex spelare, så att även spel med grupper och lag får flera omgångar.
const players = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l']

const running = (game: Game) => !!(
  game.between || game.summary === 'round' ||
  game.timing && !game.timing.finished || game.sorting && !game.sorting.finished ||
  game.reaction && !game.reaction.finished || game.bet && !game.bet.finished ||
  game.letters && !game.letters.finished || game.parcel && game.parcel.stage !== 'done' ||
  game.skating && !game.skating.finished || game.race && !game.race.finished ||
  game.drawingMatch && !game.drawingMatch.result || game.series && !game.series.done)

// Det en spelare kan göra för att föra minispelet framåt. Går inget, går klockan.
function step(game: Game, now: number): { game: Game, now: number } {
  const context = { now, online: players, wired: true, auction: AUCTION_ITEMS, draw: () => 0 }
  const commands: Command[] = players.flatMap((player): Command[] => [
    { type: 'ready', phase: game.phase, player }, { type: 'done', player },
    { type: 'drawready', player }, { type: 'wager', player, pick: 'abstain', amount: 0 }, { type: 'begin', player },
    { type: 'stop', player }, { type: 'vote', phase: game.phase, player, cleared: true }
  ])
  for (const command of commands.filter(c => c.type !== 'parcelpass')) {
    const next = play(game, command, context)
    if (next) return { game: next, now: now + 100 }
  }
  const later = now + 5000
  return { game: play(game, { type: 'timeout' }, { ...context, now: later }) ?? game, now: later }
}

/** Spelar tills minispelet är slut och kontrollerar varje läge på vägen. */
function playThrough(start: Game) {
  let game = start
  let now = 1000
  expect(running(game), 'minispelet startade').toBe(true)
  for (let i = 0; i < 5000 && running(game); i++) {
    ({ game, now } = step(game, now))
    if (!running(game)) break
    const shown = view(game, undefined, now, undefined, players)
    expect(shown.wait, 'detektivstugan mitt i minispelet').toBeUndefined()
    expect(shown.auction, 'auktionen mitt i minispelet').toBeUndefined()
    for (const command of [{ type: 'next', player: 'a' }, { type: 'bid', player: 'a', kind: 'point', amount: 1 }] as Command[]) {
      expect(play(game, command, { now, online: players, auction: AUCTION_ITEMS })).toBeUndefined()
    }
  }
  expect(running(game), 'minispelet tog slut').toBe(false)
  return game
}

const context = { now: 1000, online: players, wired: true, auction: AUCTION_ITEMS }
const run = (game: Game, command: Command) => {
  const next = play(game, command, context)
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
const allReady = (game: Game) => players.reduce((g, player) => run(g, { type: 'ready', phase: g.phase, player }), game)

describe('inget mitt i minispelet: hela spelet', () => {
  it.each(MINIGAMES.filter(id => id !== 'saker-pa-det-fysiskt'))('%s', id => {
    let game = run(newGame(), { type: 'start', players })
    game = { ...game, order: [id, ...game.order!.filter(other => other !== id)] }
    game = allReady(run(game, { type: 'host', action: 'introdone' }))
    // Förbi Would you rather, resultatlistan och vad som har hänt, och sedan auktionen.
    for (let i = 0; i < 4; i++) game = run(game, { type: 'host', action: 'skip' })
    const ended = playThrough(allReady(game))
    expect(ended.summary).toBe('outcome')
    expect(ended.wait).toBeUndefined()
  })
})

describe('inget mitt i minispelet: bara minispel', () => {
  it.each(MENU.map(item => item.id).filter(id => id !== 'would-you-rather'))('%s', id => {
    let game = run(newGame(), { type: 'start', players, mode: 'mini' })
    game = run(game, { type: 'host', action: 'pick', minigame: id } as Command)
    const ended = playThrough(allReady(game))
    expect(ended.wait).toBeUndefined()
    expect(ended.auction).toBeUndefined()
  })
})
