import { describe, expect, it } from 'vitest'
import { DRAWING_WORDS } from './drawingWords.js'

// Testgräns: ordlistan för Rita-gissa. Källa: docs/specs/minispel/RITA_GISSA_ORD.md (200 vardagsord och 100 julord).
describe('Rita-gissa ord', () => {
  it('har 300 unika ord, varav Katt och Kakburk finns', () => {
    expect(DRAWING_WORDS).toHaveLength(300)
    expect(new Set(DRAWING_WORDS).size).toBe(300)
    expect(DRAWING_WORDS).toContain('Katt')
    expect(DRAWING_WORDS).toContain('Kakburk')
  })
})
