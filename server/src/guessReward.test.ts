import { expect, it } from 'vitest'
import { guessReward } from './guessReward.js'

// Ägaren 2026-12-28 (#1201): de som kommer sist får mindre. Siffrorna är ej bekräftade.
it('ger snabbaste rätta 80, sedan 10 mindre per plats och aldrig under 20', () => {
  expect([0, 1, 2, 3, 4, 5, 6, 7, 29].map(guessReward)).toEqual([80, 70, 60, 50, 40, 30, 20, 20, 20])
})
