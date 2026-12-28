import type { GameView } from '@tomteland/shared'

const MINISPEL = ['preparation', 'timing', 'sorting', 'reaction', 'bet', 'letters', 'parcel', 'skating', 'race', 'minigame', 'drawing', 'wyr', 'result'] as const

// Ägaren 2026-12-28 (#1140): när TV:n visar ett minispel fyller bakgrunden hela skärmen. Skridskospelen har sin egen bana,
// de andra står mot platsens bild.
export function minispelvy(game?: GameView | null): 'skridsko' | 'lopp' | 'plats' | undefined {
  if (!game || game.phase === 'lobby' || game.menu) return
  if (game.race || game.bana === 'skridskolopp') return 'lopp'
  if (game.skating || game.bana === 'skridskor') return 'skridsko'
  return game.mode === 'mini' || MINISPEL.some(key => game[key]) ? 'plats' : undefined
}
