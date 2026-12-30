// Resultat och poäng innan man går vidare (#760). Offentligt för TV och mobil: tomtepengar och vem som använt vad.
import type { GameView } from '@tomteland/shared'
import type { Game } from './engine.js'

// Alla ökningar av saldot räknas som intjänade på platsen. Köp minskar bara saldot.
export function addEarned(before: Game, after: Game): Game {
  // Startpengarna när ett minispel väljs i läge B är inte intjänade (#1021).
  if (before.menu && !after.menu) return after
  // Det som betalas ut när platsen lämnas (Misstänkt-vinsten) hör inte till nästa minispel (#1101).
  if (before.phase !== after.phase) return after
  // Saldot som kommer tillbaka med den som hade lämnat (#1306) är inte heller intjänat.
  const gained = Object.entries(after.coins ?? {}).filter(([player, total]) => !before.left.includes(player) && total > (before.coins?.[player] ?? 0))
  if (!gained.length) return after
  const earned = { ...after.earned }
  for (const [player, total] of gained) earned[player] = (earned[player] ?? 0) + total - (before.coins?.[player] ?? 0)
  return { ...after, earned }
}

export function resultView(game: Game): GameView['result'] {
  // Resultatet har en egen skärm (#760).
  if (game.summary !== 'scores' && game.summary !== 'wyr') return
  const seat = (player: string) => game.players.indexOf(player) + 1
  return {
    rows: game.players.filter(p => !game.left.includes(p))
      .map(p => ({ seat: seat(p), earned: game.earned?.[p] ?? 0, total: game.coins?.[p] ?? 0 })),
    // Would you rather kommer före första auktionen och har inga fördelar eller köpta samtal att redovisa.
    // Läge B har varken fördelar, samtal eller uppdrag (#816).
    ...game.summary === 'scores' && game.mode !== 'mini' && {
      advantages: (game.used ?? []).map(({ player, kind, gave }) => ({ seat: seat(player), kind, ...gave !== undefined && { gave } })),
      // Bara vem som köpte ett samtal på platsen (#217), aldrig av vem eller vad som sades.
      calls: game.players.flatMap(p => game.calls?.[p]?.phase === game.phase ? [seat(p)] : []),
      // Bara antalet köpta uppdrag, aldrig vem (#219): uppdragen är hemliga.
      missions: Object.values(game.missionBought ?? {}).filter(phase => phase === game.phase).length
    }
  }
}
