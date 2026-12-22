import { describe, expect, it } from 'vitest'
import { withoutPhotos } from './profiles.js'

// Publikt gränssnitt: det riktiga namnet (playerName) är personuppgift och tas bort när spelet är slut, som bilden.
describe('playerName', () => {
  it('tas bort tillsammans med bilden när spelet är slut', () => {
    const profiles = { a: { id: 'N01', seat: 1, name: 'Kaos-Nisse', playerName: 'Kim', photo: 'x' } }
    expect(withoutPhotos(profiles)).toEqual({ a: { id: 'N01', seat: 1, name: 'Kaos-Nisse' } })
  })
})
