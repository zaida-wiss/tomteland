import { describe, expect, it } from 'vitest'
import { withoutPlayerNames } from './profiles.js'

// Publikt gränssnitt: det riktiga namnet (playerName) är personuppgift och tas bort när spelet är slut.
describe('playerName', () => {
  it('tas bort när spelet är slut', () => {
    const profiles = { a: { id: 'N01', seat: 1, name: 'Kaos-Nisse', playerName: 'Kim' } }
    expect(withoutPlayerNames(profiles)).toEqual({ a: { id: 'N01', seat: 1, name: 'Kaos-Nisse' } })
  })
})
