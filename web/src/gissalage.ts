import type { GameView } from '@tomteland/shared'

export type GissaLage = { open: boolean, explanation?: string, titta?: string }

// Om Gissa-symbolen går att öppna just nu, annars varför inte. `titta` ger grön kant (#441):
// när gissningen har öppnat och spelaren inte har tittat, och när slutgissningen väntar.
export function gissaLage(game: GameView, sedd: boolean): GissaLage {
  if (game.winner) return { open: false, explanation: 'Spelet är avgjort' }
  if (game.paused) return { open: false, explanation: 'Stängd under pausen' }
  if (game.final) {
    return game.final.me?.options ? { open: true, titta: 'Ditt sista svar väntar' } : { open: false, explanation: 'Slutgissningen är inte öppen' }
  }
  if (game.extra) return { open: false, explanation: 'Köp en ny gissning efter minispelet' }
  if (game.guess && !game.guess.canGuess) return { open: false, explanation: 'Nästa försök i finalen' }
  if (!game.guessOpen) return { open: false }
  return sedd ? { open: true } : { open: true, titta: 'Gissningen har öppnat' }
}
