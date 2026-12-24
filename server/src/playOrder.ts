import { randomInt } from 'node:crypto'
import { startCharade } from './charades.js'
import type { Game, RoundContext } from './engine.js'
import { startTiming } from './timing.js'

// Spelordningen (#476): vilket minispel som ligger på plats 2–10. Would you rather är alltid först och lottas inte.
// Reglerna står i docs/specs/SPELORDNING_SPEC.md. Ordningen är hemlig och lämnar aldrig servern.
const MINIGAMES = ['julcharader', 'sorteringskampen', 'gissa-tiden', 'rita-gissa', 'ballongtavling', 'reaktionsfoto',
  'saker-pa-det-muntligt', 'saker-pa-det-fysiskt', 'bokstavsgroten'] as const
export type Minigame = typeof MINIGAMES[number]

type Start = typeof startTiming
type Built = Partial<Record<Minigame, Start>>

const charades: Start = (game, context) => ({ ...game, minigame: startCharade(game, context) })

/** Minispelen som går att spela på sin plats. Lägg till en rad när ett minispel är klart; ordningen påverkas inte. */
const BUILT: Built = { julcharader: charades }

export function drawOrder(draw: (size: number) => number = randomInt): Minigame[] {
  const left = [...MINIGAMES]
  return MINIGAMES.map(() => left.splice(draw(left.length), 1)[0])
}

/** Saknas i spel som sparades innan ordningen fanns. */
export function minigameAt(game: Game): Minigame | undefined {
  return game.phase.startsWith('round-') ? game.order?.[Number(game.phase.slice(6)) - 2] : undefined
}

/** Startar platsens minispel. En placeholder spelas tills vidare som julcharader, precis som före #476. */
export function startMinigame(game: Game, context: RoundContext, built = BUILT): Game {
  const id = minigameAt(game)
  const start = (id && built[id]) ?? charades
  return start(game, context) ?? { ...game, minigame: undefined }
}
