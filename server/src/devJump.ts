// Utvecklingsläget: flytta spelet direkt till ett ställe (#245). Aldrig påslaget i drift.
import { startReactionGame } from './reaction.js'
import { startBet } from './bet.js'
import { startLettersGame } from './letters.js'
import { startParcelGame } from './parcel.js'
import { AUCTION_ITEMS } from './auction.js'
import { startTiming } from './timing.js'
import { startSorting } from './sorting.js'
import { newGame, play, type Command, type Game } from './engine.js'
import { MENU, type MiniId } from './mini.js'
import { MINIGAMES, startPicked, type Picked } from './playOrder.js'

const PLACES = ['lobby', 'intro', 'wyr', 'wyr-scores', 'news', 'scores', 'charades-start', 'charades-play', 'charades-result', 'timing', 'drawing', 'sorting', 'balloons', 'reaction', 'bet', 'letters', 'parcel', 'auction', 'guess', 'call',
  'round-2', 'round-3', 'round-4', 'round-5', 'round-6', 'round-7', 'round-8', 'round-9', 'round-10', 'final'] as const
/** Varje byggt minispel nås också med menyns namn, så att ett nytt får sin plats av sig självt. */
const MINIGAME_PLACES = MENU.map(item => item.id).filter(id => id !== 'would-you-rather' && id !== 'julcharader') as Exclude<MiniId, 'would-you-rather' | 'julcharader'>[]
export const DEV_PLACES = [...PLACES, ...MINIGAME_PLACES]
export type DevPlace = typeof PLACES[number] | MiniId
/** Spelas bara i Bara minispel: spelordningen har dem inte. */
const MINI_ONLY: DevPlace[] = MINIGAME_PLACES.filter(id => !(MINIGAMES as readonly string[]).includes(id))
/** Steg inom en plats (#734): väntan efter minispelet, eller ankomsten (redo-steget), före platsen. */
export const DEV_STEPS = ['wait', 'detective'] as const
export type DevStep = typeof DEV_STEPS[number]

// Spelar sig fram med spelets egna kommandon, så att läget alltid är ett som spelet kan hamna i.
export function devJump(current: Game, players: string[], place: DevPlace, now: number, child: string[] = [], step?: DevStep): Game | undefined {
  if (step && !place.startsWith('round-')) return
  if (place === 'lobby') return newGame()
  const context = { now, online: players, child }
  let game = newGame()
  const run = (command: Command) => { game = play(game, command, context) ?? game }
  const prepare = () => { for (const player of players) run({ type: 'ready', phase: game.phase, player }) }
  const skip = () => run({ type: 'host', action: 'skip' })
  const nextRound = () => {
    prepare()
    skip()
    while (game.summary) skip()
    // Platsens anonyma tips besvaras i stugan, där de ringer (#1117), så att de inte ringer efter hoppet.
    if (game.wait) game = { ...game, tips: game.tips?.map(tip => ({ ...tip, answered: true })) }
    skip()
    for (const player of players) run({ type: 'done', player })
    run({ type: 'next', player: players[0] })
  }

  game.lastQuestionIds = current.lastQuestionIds
  // Kort stubin i paketet, så att smällen går att titta på. I spelet lottas 5–120 sekunder.
  const shortFuse = (started: Game | undefined) => started?.parcel && { ...started, parcel: { ...started.parcel, bangAt: now + 15_000 } }

  if (MINI_ONLY.includes(place)) {
    run({ type: 'start', players, mode: 'mini' })
    run({ type: 'host', action: 'pick', minigame: place as MiniId })
    prepare()
    // Gick spelet inte att starta står menyn kvar.
    return place === 'paketet' ? shortFuse(game) : game.menu ? undefined : game
  }

  run({ type: 'start', players })
  if (game.phase === 'lobby') return
  if (place === 'intro') return game
  run({ type: 'host', action: 'introdone' })
  if (place === 'wyr') return game
  // Förbi Would you rather, resultatlistan och skärmen med vad som har hänt.
  const onward = () => { while (game.summary || game.news) skip() }
  skip()
  if (place === 'wyr-scores') return game
  if (place === 'news') {
    while (game.summary) skip()
    return game
  }
  onward()
  // Fönstret efter första minispelet, med pengar nog för ett samtal (#217).
  if (place === 'call') {
    prepare()
    skip()
    while (game.summary) skip()
    return { ...game, coins: Object.fromEntries(players.map(player => [player, 100])) }
  }
  // Rita-gissa startas av första spelaren. Hela spelets koppling till rundorna byggs i egna ärenden (#502).
  if (place === 'drawing') {
    run({ type: 'drawstart', player: players[0] })
    return game
  }
  // Runda 2 nås först här. Senare rundor spelas fram en i taget.
  while (place.startsWith('round-') && game.phase !== place && game.phase !== 'final') {
    if (game.wait) skip()
    nextRound()
  }
  // Utan steg stannar rundorna 3–10 vid ankomsten och runda 2 efter detektivläget, som förut.
  if (step === 'detective' || (!step && place.startsWith('round-') && place !== 'round-2')) return game
  if (step === 'wait') {
    prepare()
    skip()
    while (game.summary) skip()
    return game
  }
  if (place === 'charades-start' || place === 'round-2') return game
  if (place === 'scores') {
    prepare()
    skip()
    while (game.summary && game.summary !== 'scores') skip()
    return game
  }
  if (place === 'timing') return startTiming(game, context)
  if (place === 'sorting') return startSorting(game, context)
  if (place === 'balloons') return startSorting(game, context, 'balloons')
  if (place === 'reaction') return startReactionGame(game, context)
  if (place === 'bet') return startBet(game, context)
  if (place === 'letters') return startLettersGame(game, context)
  if (place === 'parcel') return shortFuse(startParcelGame(game, context))
  if (place === 'charades-play' || place === 'charades-result') {
    prepare()
    if (place === 'charades-result') skip()
    return game
  }
  if (place === 'auction') {
    prepare()
    skip()
    while (game.summary) skip()
    // Nisseauktionen öppnar när de tre minuterna efter minispelet tar slut (#491).
    game = play(game, { type: 'host', action: 'skip' }, { ...context, auction: AUCTION_ITEMS }) ?? game
    // Hoppet går förbi det som ger pengar, så att alla får något att bjuda med.
    return { ...game, coins: Object.fromEntries(players.map(player => [player, 100])) }
  }
  if (place === 'guess') {
    while (game.phase !== 'round-7') nextRound()
    prepare()
    skip()
    while (game.summary) skip()
    return game
  }
  // Minispelet på menyns namn startas med spelets egen start, samma som på dess plats.
  if ((MINIGAME_PLACES as DevPlace[]).includes(place)) {
    const started = startPicked(game, place as Picked, context)
    return place === 'paketet' ? shortFuse(started) : started
  }
  // Finalen: en runda i taget.
  while (game.phase !== 'final') nextRound()
  return game
}
