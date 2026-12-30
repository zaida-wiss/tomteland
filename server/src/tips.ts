import { randomInt } from 'node:crypto'
import type { GameView, Phase } from '@tomteland/shared'
import { CALLS } from './clues.js'
import type { Game } from './engine.js'
import { freeRef, spoken } from './clueDeal.js'
import { timingActive } from './timing.js'
import { sortingActive } from './sorting.js'
import { reactionActive } from './reaction.js'
import { betActive } from './bet.js'
import { lettersActive } from './letters.js'

// Anonyma tips (#212): ett gratis samtal per spelare och plats i detektivstugan, i dag fönstret efter minispelet.
// Reglerna står i docs/specs/MOBIL_SPEC.md, "Anonyma samtal". Bara mottagaren får veta något om sitt samtal.
export type Tip = {
  player: string
  /** Platsen tipset hör till. */
  phase: Phase
  /** Det ringer när så här många millisekunder återstår av fönstret. Då fryser paus samtalet tillsammans med fönstret. */
  rings: number
  /** Spelarens fria samtal nummer 0–8. Vilken ledtråd det blir följer spelarens egen ordning (#904). */
  text: number
  answered?: true
}

/** Lottar en tid för var och en när fönstret öppnas. En plats delar bara ut en gång. */
export function dealTips(game: Game, duration: number, draw: (size: number) => number = randomInt): Game {
  if (game.tips?.some(tip => tip.phase === game.phase)) return game
  const dealt = game.players.flatMap((player): Tip[] => {
    // Den som kom in mitt i spelet börjar där de andra är (#1317), inte vid den första ledtråden.
    const text = (game.missed?.[player] ?? 0) + (game.tips?.filter(tip => tip.player === player).length ?? 0)
    return game.left.includes(player) || text >= CALLS ? [] : [{ player, phase: game.phase, rings: draw(duration) + 1, text }]
  })
  return { ...game, tips: [...game.tips ?? [], ...dealt] }
}

const playing = (game: Game) => (game.minigame && !game.minigame.finished) || timingActive(game) || sortingActive(game)
  || reactionActive(game) || betActive(game) || lettersActive(game)
  || (game.drawing && (game.drawing.some(turn => turn.stage !== 'finished') || (game.drawingMatch && !game.drawingMatch.result)))

// Spelarens äldsta obesvarade tips som har börjat ringa. Samtal ringer bara i detektivstugan (#1117), aldrig under
// paus, ett minispel, en auktion eller när spelet är avgjort. Ett som inte hörts väntar till nästa stuga.
function ringing(game: Game, player: string, now: number): Tip | undefined {
  const bought = game.calls?.[player]
  const busy = game.paused || game.news || game.summary || game.ready || game.winner || game.solved || playing(game) || (game.auction && !game.auction.resolved)
    || (bought && !bought.done)
  const { wait } = game
  // I finalen ringer det som inte hunnit höras, så att ingen ledtråd går förlorad före gissningen (#904).
  const final = game.phase === 'final' && !game.sealed?.[player]
  if (busy || !(wait?.after || final) || game.left.includes(player)) return
  return game.tips?.find(tip => tip.player === player && !tip.answered
    && !(wait && tip.phase === game.phase && wait.deadline - now > tip.rings))
}

export function tipView(game: Game, player: string, now: number): GameView['tip'] {
  const tip = ringing(game, player, now)
  const ref = tip && freeRef(game, player, tip.text)
  return ref === undefined ? undefined : { id: tip!.phase, ...spoken(game, ref, player) }
}

/** Spelaren har hört tipset och lagt på. Först då är det besvarat. */
export function hangUp(game: Game, player: string, id: string, now: number): Game | undefined {
  const tip = ringing(game, player, now)
  if (tip?.phase !== id) return
  return { ...game, tips: game.tips!.map(other => other === tip ? { ...tip, answered: true } : other) }
}
