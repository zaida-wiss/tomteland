// Resultat och poäng innan man går vidare (#760). Offentligt för TV och mobil: tomtepengar och vem som använt vad.
import type { GameView } from '@tomteland/shared'
import { betActive } from './bet.js'
import { lettersActive } from './letters.js'
import { reactionActive } from './reaction.js'
import { sortingActive } from './sorting.js'
import { timingActive } from './timing.js'
import type { Game } from './engine.js'

// Alla ökningar av saldot räknas som intjänade på platsen. Köp minskar bara saldot.
export function addEarned(before: Game, after: Game): Game {
  const gained = Object.entries(after.coins ?? {}).filter(([player, total]) => total > (before.coins?.[player] ?? 0))
  if (!gained.length) return after
  const earned = { ...after.earned }
  for (const [player, total] of gained) earned[player] = (earned[player] ?? 0) + total - (before.coins?.[player] ?? 0)
  return { ...after, earned }
}

// En runda eller ett minispel är slut och inget annat pågår.
function roundOver(game: Game) {
  if (game.wyr) return game.wyr.stage === 'reveal'
  if (!game.phase.startsWith('round-') || game.ready || game.wait && !game.wait.after) return false
  if (game.auction && !game.auction.resolved) return false
  if (game.bet?.stage === 'result') return true
  const running = timingActive(game) || sortingActive(game) || reactionActive(game) || betActive(game) || lettersActive(game)
    || game.minigame && !game.minigame.finished || game.drawing && game.drawing.stage !== 'finished'
  if (running) return false
  return !!(game.wait || game.minigame || game.timing || game.sorting || game.reaction || game.bet || game.letters || game.drawing)
}

export function resultView(game: Game): GameView['result'] {
  if (!roundOver(game)) return
  const seat = (player: string) => game.players.indexOf(player) + 1
  return {
    rows: game.players.filter(p => !game.left.includes(p))
      .map(p => ({ seat: seat(p), earned: game.earned?.[p] ?? 0, total: game.coins?.[p] ?? 0 })),
    // Would you rather kommer före första auktionen och har inga fördelar eller köpta samtal att redovisa.
    ...!game.wyr && {
      advantages: (game.used ?? []).map(({ player, kind }) => ({ seat: seat(player), kind })),
      // Bara vem som köpte ett samtal på platsen (#217), aldrig av vem eller vad som sades.
      calls: game.players.flatMap(p => game.calls?.[p]?.phase === game.phase ? [seat(p)] : []),
      // Bara antalet köpta uppdrag, aldrig vem (#219): uppdragen är hemliga.
      missions: Object.values(game.missionBought ?? {}).filter(phase => phase === game.phase).length
    }
  }
}
