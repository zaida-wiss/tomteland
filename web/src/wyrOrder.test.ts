import { describe, expect, test } from 'vitest'
import { blandaOrdning } from './wyrOrder'

// Publikt gränssnitt: blandaOrdning(antal, slump) ger en slumpad ordning av 0..antal-1 för i vilken ruta på telefonen
// varje svarsalternativ hamnar. Alla alternativ finns med exakt en gång; slumpen kan styras i testet.
describe('blandaOrdning', () => {
  test('innehåller varje alternativ exakt en gång', () => {
    for (let i = 0; i < 50; i++) expect([...blandaOrdning(5)].sort()).toEqual([0, 1, 2, 3, 4])
  })
  test('ger olika ordningar med olika slump, och en känd ordning med känd slump', () => {
    expect(blandaOrdning(5, () => 0)).toEqual([1, 2, 3, 4, 0])
    expect(blandaOrdning(5, () => 0.999)).toEqual([0, 1, 2, 3, 4])
    const seen = new Set(Array.from({ length: 200 }, () => blandaOrdning(5).join()))
    expect(seen.size).toBeGreaterThan(20)
  })
})
