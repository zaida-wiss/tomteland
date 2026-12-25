import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { ElfPortrait } from './ElfPortrait'
import { childBands, holeFor, nisseIds, viewBoxFor } from './elfHole'

// Var i målbilden en punkt i källbilden hamnar.
const at = (id: string, y: number) => {
  const band = childBands(id).find(b => y >= b.from && y <= b.to)!
  return band.y + (y - band.from) * band.height / (band.to - band.from)
}

it('ritar varje barnnisse två tredjedelar så hög, med fötterna på samma linje (#590)', () => {
  for (const id of nisseIds) {
    const { y: top, height } = viewBoxFor(id, 'stand')
    const feet = top + height
    expect(at(id, feet)).toBeCloseTo(feet, 0)
    expect((at(id, feet) - at(id, top)) / height).toBeCloseTo(2 / 3, 2)
  }
})

it('behåller ansiktet nästan lika stort: det är kroppen som blir mindre (#590)', () => {
  for (const id of nisseIds) {
    const [head, ...body] = childBands(id)
    const hole = holeFor(id)
    expect(head.from).toBe(0)
    expect(head.to).toBeGreaterThanOrEqual(hole.cy + hole.ry)
    expect(head.sx).toBeGreaterThanOrEqual(.85)
    expect(head.height / head.to).toBeCloseTo(head.sx)
    const last = body[body.length - 1]
    expect(last.height / (last.to - last.from)).toBeGreaterThan(.3)
    expect(last.height / (last.to - last.from)).toBeLessThan(.6)
    // Banden hänger ihop utan glipor.
    childBands(id).slice(1).forEach((band, i) => {
      const above = childBands(id)[i]
      expect(band.from).toBeCloseTo(above.to)
      expect(band.y).toBeCloseTo(above.y + above.height)
    })
  }
})

it('ritar barnet mindre i hel figur men inte i ansiktsutsnitten (#590)', () => {
  for (const view of ['full', 'stand'] as const) {
    const adult = renderToStaticMarkup(<ElfPortrait id="N03" view={view} />)
    const child = renderToStaticMarkup(<ElfPortrait id="N03" view={view} child />)
    expect(child).toContain('data-barn')
    expect(adult).not.toContain('data-barn')
    expect(child.match(/viewBox="[^"]*"/)![0]).toBe(adult.match(/viewBox="[^"]*"/)![0])
  }
  for (const view of ['face', 'head'] as const) {
    expect(renderToStaticMarkup(<ElfPortrait id="N03" view={view} child />)).not.toContain('data-barn')
  }
})
