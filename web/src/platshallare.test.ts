import { expect, it } from 'vitest'
import { platshallare } from './platshallare'
import { MINIGAMES } from '../../server/src/playOrder'

// #843: en platshållare per minispel på sin plats i spelordningen, med namn och kort ram.
it('visar minispelen i spelets ordning, på plats 2–10', () => {
  const order = [...MINIGAMES].reverse()
  const rows = platshallare(order)
  expect(rows.map(row => row.plats)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10])
  expect(rows.map(row => row.id)).toEqual(order)
  for (const row of rows) expect([row.namn.length, row.ram.length].every(length => length > 0), row.id).toBe(true)
})

it('har en platshållare för varje minispel även innan ordningen är lottad', () => {
  expect(platshallare([]).map(row => row.id)).toEqual([...MINIGAMES])
})
