import { describe, expect, test } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { ElfPortrait } from './ElfPortrait'
import { faceFrame, imageHeight, imageWidth, nisseIds, outlineContains, outlineFor } from './elfHole'

// Publikt gränssnitt (ägaren 2026-12-24, #687): ansiktshålet följer varje nisses egen kontur, inte en gemensam ellips.
//   outlineFor(id)             -> konturen i helkroppsbildens pixlar, som lista av [x, y]
//   outlineContains(o, x, y)   -> om en punkt ligger innanför konturen
//   faceFrame(id)              -> rutan som spelarens foto fyller (konturens omslutande ruta)
const contoured = nisseIds.slice(0, 27)

describe('outlineFor', () => {
  test('varje nisse har en kontur inom bilden, runt ansiktets mitt', () => {
    for (const id of nisseIds) {
      const outline = outlineFor(id)
      expect(outline.length).toBeGreaterThanOrEqual(20)
      for (const [x, y] of outline) {
        expect(x >= 0 && x <= imageWidth && y >= 0 && y <= imageHeight(id)).toBe(true)
      }
    }
    for (const id of contoured) expect(outlineContains(outlineFor(id), 292, 385)).toBe(true)
  })

  test('N01–N27 har var sin kontur', () => {
    expect(new Set(contoured.map(id => JSON.stringify(outlineFor(id)))).size).toBe(27)
  })

  test('fotot hamnar inte utanför huvudet där ansiktet går ihop med bakgrunden under örat', () => {
    for (const id of ['N21', 'N24']) expect(outlineContains(outlineFor(id), 368, 440)).toBe(false)
  })

  test('fotots ruta är konturens omslutande ruta', () => {
    const xs = outlineFor('N07').map(p => p[0]), ys = outlineFor('N07').map(p => p[1])
    expect(faceFrame('N07')).toEqual({
      x: Math.min(...xs), y: Math.min(...ys),
      width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys)
    })
  })

  test('porträttet klipper fotot efter nissens kontur', () => {
    const svg = renderToStaticMarkup(<ElfPortrait id="N07" photo="data:,"/>)
    expect(svg).toContain(`<polygon points="${outlineFor('N07').join(' ')}"`)
  })
})
