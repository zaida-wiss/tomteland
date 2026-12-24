import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { DRAWING_WORDS, drawingClip } from './drawingWords.js'

// Testgräns: ordlistan för Rita-gissa. Källa: docs/specs/minispel/RITA_GISSA_ORD.md (200 vardagsord och 100 julord).
describe('Rita-gissa ord', () => {
  it('har 300 unika ord, varav Katt och Kakburk finns', () => {
    expect(DRAWING_WORDS).toHaveLength(300)
    expect(new Set(DRAWING_WORDS).size).toBe(300)
    expect(DRAWING_WORDS).toContain('Katt')
    expect(DRAWING_WORDS).toContain('Kakburk')
  })
})

// #509: varje ord har ett ljudklipp, med samma nummer som i specens lista (rita-vardag-N, rita-jul-N).
describe('Rita-gissa ljudklipp', () => {
  const spec = readFileSync(new URL('../../docs/specs/minispel/RITA_GISSA_ORD.md', import.meta.url), 'utf8')
  const list = (heading: string) => {
    const section = spec.split(/^## /m).find(part => part.startsWith(heading)) ?? ''
    return [...section.matchAll(/^\d+\. (.+)$/gm)].map(match => match[1]!.trim())
  }
  it('ger klippet med samma nummer som ordet har i specen', () => {
    const everyday = list('Vardagsord')
    const christmas = list('Julord')
    expect(drawingClip(everyday[0]!)).toBe('rita-vardag-1')
    expect(drawingClip(everyday[199]!)).toBe('rita-vardag-200')
    expect(drawingClip(christmas[0]!)).toBe('rita-jul-1')
    expect(drawingClip(christmas[99]!)).toBe('rita-jul-100')
  })
  it('har ett klipp för alla 300 ord, och ingen okänd ordlista', () => {
    const clips = DRAWING_WORDS.map(word => drawingClip(word))
    expect(new Set(clips).size).toBe(300)
    expect(drawingClip('Inget ord')).toBeUndefined()
  })
})
