import { expect, it } from 'vitest'
import type { GameView } from '@tomteland/shared'
import { gissaLage } from './gissalage'

const game = (extra: object) => ({ guessOpen: false, paused: false, ...extra }) as unknown as GameView
const open = { guessOpen: true, guess: { canGuess: true } }
const final = (me: object) => ({ phase: 'final', final: { closed: false, me } })

// #441, ägaren 2026-12-24: ”markera med röd boarder när man behöver titta där”.
it('Gissa får grön kant när gissningen har öppnats och spelaren inte har tittat', () => {
  expect(gissaLage(game(open), false)).toEqual({ open: true, titta: 'Gissningen har öppnat' })
  expect(gissaLage(game(open), true)).toEqual({ open: true })
})

it('Gissa får grön kant i finalen tills slutgissningen är lämnad', () => {
  expect(gissaLage(game(final({ options: {} })), true)).toEqual({ open: true, titta: 'Ditt sista svar väntar' })
  expect(gissaLage(game(final({ sealed: true })), true)).not.toHaveProperty('titta')
})

it.each([
  [{}, undefined],
  [{ ...open, paused: true }, 'Stängd under pausen'],
  [{ winner: 1 }, 'Spelet är avgjort'],
  [{ guessOpen: true, guess: { canGuess: false } }, 'Nästa försök i finalen']
])('en stängd gissning har ingen grön kant', (extra, explanation) => {
  expect(gissaLage(game(extra), false)).toEqual({ open: false, ...explanation && { explanation } })
})
