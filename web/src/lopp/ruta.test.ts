import { describe, expect, it } from 'vitest'
import { ruta } from './ruta'

// Ägaren 2027-01-01 (#1401): en ruta ”från knäna upp till brösten”, som anpassar sig i storlek med spelaren.
// Testgräns: måtten från mätningen in, rutans kanter ut, som andelar av bilden.
const RATIO = .75
/** En stående spelare av längden `tall` (andel av bildhöjden), med fötterna i golvet `floor`. Armspannet är lika med längden. */
const person = (tall: number, floor = .95, seen = true) => ({
  from: .5, floor: seen ? floor : 1, shoulders: floor - .82 * tall, arm: .55 * tall / 2 / RATIO
})

describe('rutan på kameraskärmen', () => {
  it.each([['ett barn', .5], ['en vuxen', .85]])('går från knäna till bröstet på %s', (_, tall) => {
    const box = ruta(person(tall), RATIO)
    const knee = .95 - .28 * tall, chest = .95 - .72 * tall
    expect(box.bottom).toBeCloseTo(knee, 1)
    expect(box.top).toBeCloseTo(chest, 1)
  })

  it('är större för den som är större, på både höjden och bredden', () => {
    const small = ruta(person(.5), RATIO), large = ruta(person(.85), RATIO)
    expect(large.bottom - large.top).toBeGreaterThan((small.bottom - small.top) * 1.4)
    expect(large.half).toBeGreaterThan(small.half * 1.4)
  })

  it('räknar ut knäna från armarna när fötterna inte syns', () => {
    const seen = ruta(person(.6, .9), RATIO), unseen = ruta(person(.6, .9, false), RATIO)
    expect(unseen.bottom).toBeCloseTo(seen.bottom, 1)
  })

  it('har sidorna där händer och fötter räknas som ute', () => {
    expect(ruta(person(.7), RATIO).half).toBeCloseTo(person(.7).arm)
  })

  it.each([['nära kameran', { from: .5, floor: 1, shoulders: .6, arm: .45 }], ['högt upp i bilden', { from: .5, floor: 1, shoulders: 0, arm: .1 }], ['före mätningen', undefined]])('ryms i bilden med plats för texten och går aldrig ihop: %s', (_, lines) => {
    const { top, bottom, half, from } = ruta(lines, RATIO)
    expect(top).toBeGreaterThanOrEqual(.08)
    expect(bottom).toBeLessThanOrEqual(.92)
    expect(bottom - top).toBeGreaterThanOrEqual(.2)
    expect(from - half).toBeGreaterThanOrEqual(.03)
    expect(from + half).toBeLessThanOrEqual(.97)
  })
})
