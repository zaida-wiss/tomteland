import { describe, expect, test } from 'vitest'
import { nisseIds, imageWidth, imageHeight, holeFor, viewBoxFor, photoFrame, holeContains, imageUrl, faceOval, portraitBands } from './elfHole'

// Publikt gränssnitt som testas (beslutet 2026-12-19, "Ansiktet anpassas till ett hål i nissen"):
//   nisseIds           -> alla nissebilder, unika (inga dubletter)
//   holeFor(id)        -> hålet i helkroppsbildens pixlar: { shape: 'ellipse', cx, cy, rx, ry }
//   viewBoxFor(id, v)  -> vad som visas: 'full' = hela nissen, 'face' = från axlarna upp till luvspetsen
//   photoFrame(hole)   -> rutan som spelarens foto fyller (hålets omslutande ruta)
//   holeContains(h,x,y)-> om en punkt ligger i hålet
// Bilderna är data: fler nissar läggs till utan kodändring.

describe('nisseIds', () => {
  test('alla nissar är unika och har id N01, N02, …', () => {
    expect(new Set(nisseIds).size).toBe(nisseIds.length)
    expect(nisseIds.length).toBeGreaterThanOrEqual(30)
    expect(nisseIds[29]).toBe('N30')
    expect(nisseIds[0]).toBe('N01')
  })
})

describe('holeFor', () => {
  test('hålet ligger inom bilden för varje nisse', () => {
    for (const id of nisseIds) {
      const hole = holeFor(id)
      expect(hole.shape).toBe('ellipse')
      expect(hole.cx - hole.rx).toBeGreaterThanOrEqual(0)
      expect(hole.cx + hole.rx).toBeLessThanOrEqual(imageWidth)
      expect(hole.cy - hole.ry).toBeGreaterThanOrEqual(0)
      expect(hole.cy + hole.ry).toBeLessThanOrEqual(imageHeight(id))
    }
  })

  test('okänt id ger första nissen i stället för att krascha', () => {
    expect(holeFor('okänd')).toEqual(holeFor('N01'))
    expect(holeFor('N99')).toEqual(holeFor('N01'))
  })
})

describe('viewBoxFor', () => {
  test('helkroppen visar hela bilden', () => {
    for (const id of nisseIds) {
      expect(viewBoxFor(id, 'full')).toEqual({ x: 0, y: 0, width: imageWidth, height: imageHeight(id) })
    }
  })

  test('ansiktsvyn börjar vid luvspetsen och slutar under hålet vid axlarna, med hela hålet synligt', () => {
    for (const id of nisseIds) {
      const hole = holeFor(id)
      const box = viewBoxFor(id, 'face')
      expect(box.y).toBe(0)
      expect(box.height).toBeGreaterThan(hole.cy + hole.ry)
      expect(box.height).toBeLessThan(imageHeight(id) * 0.6)
      expect(box.width).toBe(imageWidth)
    }
  })
})

describe('photoFrame', () => {
  test('fotots ruta är hålets omslutande ruta', () => {
    const hole = holeFor('N07')
    const frame = photoFrame(hole)
    expect(frame.width).toBe(2 * hole.rx)
    expect(frame.height).toBe(2 * hole.ry)
    expect(frame.x).toBe(hole.cx - hole.rx)
    expect(frame.y).toBe(hole.cy - hole.ry)
  })
})

describe('holeContains', () => {
  test('mitten ligger i hålet, hörnen av den omslutande rutan gör det inte', () => {
    const hole = holeFor('N01')
    expect(holeContains(hole, hole.cx, hole.cy)).toBe(true)
    expect(holeContains(hole, hole.cx - hole.rx, hole.cy - hole.ry)).toBe(false)
  })
})

describe('nissebilderna är bilder, inte alias', () => {
  test('varje id N01–N30 har en egen bildfil', async () => {
    const { existsSync } = await import('node:fs')
    for (const id of nisseIds) expect(existsSync(new URL(`../public/nissar/${id}.webp`, import.meta.url))).toBe(true)
  })

  test('N21–N30 ger egna bilder, inte kopior av N01–N10', () => {
    expect(imageUrl('N21')).toBe('/nissar/N21.webp')
    expect(imageUrl('N30')).toBe('/nissar/N30.webp')
  })
})

describe('bildfilernas mått', () => {
  // Läser bredd och höjd ur webp-huvudet (VP8X eller VP8L).
  async function webpSize(id: string) {
    const { readFileSync } = await import('node:fs')
    const b = readFileSync(new URL(`../public/nissar/${id}.webp`, import.meta.url))
    if (b.toString('ascii', 12, 16) === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) }
    const bits = b.readUInt32LE(21)
    return { w: 1 + (bits & 0x3fff), h: 1 + ((bits >> 14) & 0x3fff) }
  }

  test('varje bild är 600 px bred och lika hög som tabellen säger', async () => {
    for (const id of nisseIds) expect(await webpSize(id)).toEqual({ w: imageWidth, h: imageHeight(id) })
  })

  // Ägaren 2026-12-24 (#687): hålet är avlångt som ramen i fotosteget, placerat och skalat per nisse.
  // Tre äldre bilder har ett rundare hål. Efter bildbytet (ägaren 2026-12-28) ligger de på N18, N26 och N29.
  const rundare = ['N18', 'N26', 'N29']
  test('de 27 nyare bilderna har ett avlångt hål i samma form som ramen i fotosteget', () => {
    expect(faceOval).toEqual({ width: 3, height: 4 })
    const nyare = nisseIds.filter(id => !rundare.includes(id))
    expect(nyare).toHaveLength(27)
    for (const id of nyare) {
      const hole = holeFor(id)
      expect(hole.rx / hole.ry).toBeCloseTo(faceOval.width / faceOval.height, 5)
    }
  })

  // ”De som ser tjejiga ut får tjejiga namn”: bilden har flyttat till namnet, med sitt hål.
  test('de bytta bildernas hål har följt med bilden', () => {
    expect([imageHeight('N18'), imageHeight('N26'), imageHeight('N29')]).toEqual([1411, 1555, 1563])
    expect([imageHeight('N28'), imageHeight('N30')]).toEqual([1240, 1240])
    expect(holeFor('N02')).toMatchObject({ cy: 373, ry: 108 })
    expect(holeFor('N12')).toMatchObject({ cy: 380, ry: 104 })
  })
})

// Resultattabellen (#1103): stående porträtt med hela luvan, lika stort ansikte för alla.
test('porträttet är stående 3:4 med ansiktet lika stort och på samma plats, och hela luvan inom rutan', () => {
  for (const id of nisseIds) {
    const hole = holeFor(id)
    const r = Math.min(hole.rx, hole.ry)
    const box = viewBoxFor(id, 'portratt')
    expect(box.width / box.height).toBeCloseTo(3 / 4)
    expect(2 * r / box.width).toBeCloseTo(.45, 2)
    expect((hole.cx - box.x) / box.width).toBeCloseTo(.5)
    expect((hole.cy - box.y) / box.height).toBeCloseTo(4.2 / 5.9)
    const [face, hat] = portraitBands(id)
    // Ansiktet ritas utan att tryckas ihop.
    expect(face.height).toBeCloseTo(face.to - face.from)
    expect(face.from).toBeLessThan(hole.cy - hole.ry)
    // Luvans översta punkt hamnar inom rutan.
    const top = viewBoxFor(id, 'stand').y
    expect(hat.y + top * hat.height / (hat.to - hat.from)).toBeGreaterThanOrEqual(box.y - .5)
  }
})
