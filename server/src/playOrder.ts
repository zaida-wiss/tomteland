import { randomInt } from 'node:crypto'
import { startCharades } from './charades.js'
import { startBet } from './bet.js'
import { startMatch, TEAM_PLAYERS } from './drawingMatch.js'
import type { Game, RoundContext } from './engine.js'
import { startLettersGame } from './letters.js'
import { startReactionGame } from './reaction.js'
import { startSorting } from './sorting.js'
import { startTiming } from './timing.js'

// Spelordningen (#476): vilket minispel som ligger på plats 2–10. Would you rather är alltid först och lottas inte.
// Reglerna står i docs/specs/SPELORDNING_SPEC.md. Ordningen är hemlig och lämnar aldrig servern.
export const MINIGAMES = ['julcharader', 'sorteringskampen', 'gissa-tiden', 'rita-gissa', 'ballongtavling', 'reaktionsfoto',
  'saker-pa-det-muntligt', 'saker-pa-det-fysiskt', 'bokstavsgroten'] as const
export type Minigame = typeof MINIGAMES[number]

type Start = (game: Game, context: RoundContext) => Game | undefined
type Built = Partial<Record<Minigame, Start>>

const charades: Start = (game, context) => startCharades(game, context)

// Rita-gissa startar av sig själv som lagspel (#505). Spel var för sig, för två eller tre, är inte byggt än.
const drawing: Start = (game, context) => {
  const players = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  if (players.length < TEAM_PLAYERS) return
  const state = startMatch(players, game.drawingWords ?? [], context.online)
  return state && { ...game, ready: undefined, overrides: undefined, wait: undefined,
    drawing: state.turn, drawingMatch: state.match, drawingWords: state.used }
}

/** Minispelen som går att spela på sin plats. Lägg till en rad när ett minispel är klart; ordningen påverkas inte. */
const BUILT: Built = {
  julcharader: charades,
  'gissa-tiden': startTiming,
  sorteringskampen: (game, context) => startSorting(game, context),
  ballongtavling: (game, context) => startSorting(game, context, 'balloons'),
  reaktionsfoto: startReactionGame,
  'saker-pa-det-muntligt': startBet,
  'bokstavsgroten': startLettersGame,
  'rita-gissa': drawing
}
const ABOUT: Record<Minigame, string> = {
  julcharader: 'En nisse visar en julfras utan ord. Ni andra gissar högt.',
  'gissa-tiden': 'Stoppa din tid på mobilen när du tror att två minuter har gått.',
  sorteringskampen: 'Sortera era egna bollar. Stoppa din tid på mobilen när du är klar.',
  ballongtavling: 'Flytta muggarna med en ballong. Stoppa din tid på mobilen när du är klar.',
  reaktionsfoto: 'Ni får en mening. Ta en bild av er reaktion med mobilen.',
  'saker-pa-det-muntligt': 'Säker på det? En i taget får en muntlig utmaning på tid.',
  'saker-pa-det-fysiskt': 'En nisse visar en julfras utan ord. Ni andra gissar högt.',
  bokstavsgroten: 'Flytta bokstäverna på mobilen tills det blir ett julord.',
  'rita-gissa': 'En i laget ritar på mobilen och laget gissar högt.'
}

export function drawOrder(draw: (size: number) => number = randomInt): Minigame[] {
  const left = [...MINIGAMES]
  return MINIGAMES.map(() => left.splice(draw(left.length), 1)[0])
}

/** Saknas i spel som sparades innan ordningen fanns. */
export function minigameAt(game: Game): Minigame | undefined {
  return game.phase.startsWith('round-') ? game.order?.[Number(game.phase.slice(6)) - 2] : undefined
}

// Utan inkopplingen (testläget) och för det som inte är byggt spelas julcharader.
const built = (game: Game): Built => game.wired ? BUILT : { julcharader: charades }

/** Förklaringen i förberedelsen. Bara den aktuella platsens spel, aldrig kommande. */
export function aboutMinigame(game: Game, present: number): string {
  return ABOUT[playedAt(game, present)]
}

export const playsCharades = (game: Game, present: number) => playedAt(game, present) === 'julcharader'

// Det som faktiskt kommer att spelas. En placeholder spelas som julcharader.
function playedAt(game: Game, present: number): Minigame {
  const id = minigameAt(game)
  const plays = id && built(game)[id] && !(id === 'rita-gissa' && present < TEAM_PLAYERS)
  return plays ? id : 'julcharader'
}

/** Startar platsens minispel. En placeholder spelas tills vidare som julcharader, precis som före #476. */
export function startMinigame(game: Game, context: RoundContext, start = built(game)): Game {
  const id = minigameAt(game)
  const other = id && id !== 'julcharader' ? start[id]?.(game, context) : undefined
  // En julcharad från platsen innan får inte ligga kvar och synas bredvid det nya minispelet.
  if (other) return { ...other, minigame: undefined, teams: undefined }
  return charades(game, context) ?? { ...game, minigame: undefined }
}
