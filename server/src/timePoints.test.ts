import { expect, it } from 'vitest'
import { timePoints } from './timePoints.js'

// Ägaren 2026-12-30 (#1218): ett poäng mindre varannan sekund. Två minuter: 80 direkt, 20 när tiden är slut.
it('ger 80 direkt, ett poäng mindre varannan sekund och 20 när två minuter är slut', () => {
  const two = 120000
  expect([0, 1999, 2000, 4000, 60000, 119999, two].map(ms => timePoints(ms, two))).toEqual([80, 80, 79, 78, 50, 21, 20])
})

// Ej bekräftad tolkning: annan speltid sprider samma 80 till 20 över hela tiden.
it('sprider 80 till 20 över hela speltiden när den är kortare eller längre', () => {
  expect([0, 30000, 60000].map(ms => timePoints(ms, 60000))).toEqual([80, 50, 20])
  expect([5999, 6000, 180000, 360000].map(ms => timePoints(ms, 360000))).toEqual([80, 79, 50, 20])
})

it('går aldrig utanför 20 till 80', () => {
  expect([-500, 500000].map(ms => timePoints(ms, 120000))).toEqual([80, 20])
})
