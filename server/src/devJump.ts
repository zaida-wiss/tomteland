// Utvecklingsläget: flytta spelet direkt till ett ställe (#245). Aldrig påslaget i drift.
import { startReactionGame } from './reaction.js'
import { startBet } from './bet.js'
import { startLettersGame } from './letters.js'
import { AUCTION_ITEMS } from './auction.js'
import { startTiming } from './timing.js'
import { startSorting } from './sorting.js'
import { newGame, play, WAIT_TIME, type Command, type Game } from './engine.js'

export const DEV_PLACES = ['lobby', 'intro', 'wyr', 'charades-start', 'charades-play', 'charades-result', 'timing', 'drawing', 'sorting', 'balloons', 'reaction', 'bet', 'letters', 'auction', 'guess', 'call',
  'round-2', 'round-3', 'round-4', 'round-5', 'round-6', 'round-7', 'round-8', 'round-9', 'round-10', 'final'] as const
export type DevPlace = typeof DEV_PLACES[number]

// Steg inom en plats (#734): väntan efter minispelet, eller detektivläget före platsen.
export type DevStep = 'after' | 'detective'
const MINIGAME_PLACES: DevPlace[] = ['charades-play', 'timing', 'sorting', 'balloons', 'reaction', 'bet', 'letters']

// Spelar sig fram med spelets egna kommandon, så att läget alltid är ett som spelet kan hamna i.
export function devJump(current: Game, players: string[], place: DevPlace, now: number, child: string[] = [], step?: DevStep): Game | undefined {
  const context = { now, online: players, child }
  const game = arrive(current, players, place, now, child, step)
  if (!game || step !== 'after' || !MINIGAME_PLACES.includes(place)) return game
  // Spelet avslutas med sina egna timeout-kommandon, så att fönstret efter minispelet öppnas som vanligt.
  let after = game
  let clock = now
  for (let tries = 0; tries < 200 && !after.wait?.after; tries++) {
    clock += 60_000
    after = play(after, { type: 'timeout' }, { ...context, now: clock }) ?? after
  }
  return after.wait ? { ...after, wait: { after: true, deadline: now + WAIT_TIME } } : after
}

function arrive(current: Game, players: string[], place: DevPlace, now: number, child: string[], step: DevStep | undefined): Game | undefined {
  if (place === 'lobby') return newGame()
  const context = { now, online: players, child }
  let game = newGame()
  const run = (command: Command) => { game = play(game, command, context) ?? game }
  const prepare = () => { for (const player of players) run({ type: 'ready', phase: game.phase, player }) }
  const skip = () => run({ type: 'host', action: 'skip' })
  const nextRound = () => {
    skip()
    prepare()
    skip()
    skip()
    // Platsens anonyma tips besvaras, så att de inte ringer på platsen man hoppar till.
    for (const player of players) run({ type: 'tipheard', player, id: game.phase })
    for (const player of players) run({ type: 'done', player })
    run({ type: 'next', player: players[0] })
  }

  game.lastQuestionIds = current.lastQuestionIds
  run({ type: 'start', players })
  if (game.phase === 'lobby') return
  if (place === 'intro') return game
  run({ type: 'host', action: 'introdone' })
  if (place === 'wyr') return game
  skip()
  // Fönstret före första minispelet, med pengar nog för ett samtal (#217).
  if (place === 'call') return { ...game, coins: Object.fromEntries(players.map(player => [player, 100])) }
  // Rita-gissa startas av första spelaren. Hela spelets koppling till rundorna byggs i egna ärenden (#502).
  if (place === 'drawing') {
    run({ type: 'drawstart', player: players[0] })
    return game
  }
  // Detektivläget före platsen är de tre minuterna före minispelet, och det stannar här.
  if (step === 'detective') return game
  skip()
  if (place === 'charades-start' || place === 'round-2') return game
  if (place === 'timing') return startTiming(game, context)
  if (place === 'sorting') return startSorting(game, context)
  if (place === 'balloons') return startSorting(game, context, 'balloons')
  if (place === 'reaction') return startReactionGame(game, context)
  if (place === 'bet') return startBet(game, context)
  if (place === 'letters') return startLettersGame(game, context)
  if (place === 'charades-play' || place === 'charades-result') {
    prepare()
    if (place === 'charades-result') skip()
    return game
  }
  if (place === 'auction') {
    prepare()
    skip()
    // Nisseauktionen öppnar när de tre minuterna efter minispelet tar slut (#491).
    game = play(game, { type: 'host', action: 'skip' }, { ...context, auction: AUCTION_ITEMS }) ?? game
    // Hoppet går förbi det som ger pengar, så att alla får något att bjuda med.
    return { ...game, coins: Object.fromEntries(players.map(player => [player, 100])) }
  }
  if (place === 'guess') {
    while (game.phase !== 'round-7') nextRound()
    skip()
    prepare()
    skip()
    return game
  }
  // Övriga platser: rundor 3–10 och finalen, en runda i taget.
  while (game.phase !== place && game.phase !== 'final') nextRound()
  return game
}
