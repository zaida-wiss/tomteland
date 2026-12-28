import { describe, expect, it } from 'vitest'
import { visningsnamn } from './namn'

// Alla namn här är påhittade.
describe('namnet som visas i minispelen (ägaren 2026-12-28)', () => {
  const nisse = ['Bus-Nisse', 'Gröt-Nisse', 'Snurr-Nisse']

  it('är förnamnet, och nissenamnet för den som inte har skrivit något', () => {
    expect(visningsnamn(nisse, [{ seat: 1, playerName: ' Alva Exempel ' }, { seat: 2 }])).toEqual(['Alva', 'Gröt-Nisse', 'Snurr-Nisse'])
  })

  it('får nissenamnet efter sig när två har samma förnamn, så att de går att skilja åt', () => {
    expect(visningsnamn(nisse, [{ seat: 1, playerName: 'Kim' }, { seat: 2, playerName: 'kim' }, { seat: 3, playerName: 'Bo' }]))
      .toEqual(['Kim · Bus-Nisse', 'kim · Gröt-Nisse', 'Bo'])
  })

  it('är oförändrat utan namnlista', () => {
    expect(visningsnamn(undefined, [])).toBeUndefined()
  })
})
