import { describe, expect, test } from 'vitest'
import { holeFor, portraitBox, photoFrame, holeContains } from './elfHole'

// Publikt gränssnitt som testas (beslutet 2026-12-19, "Ansiktet anpassas till ett hål i nissen"):
//   holeFor(id)       -> nissens hål: { shape: 'ellipse', cx, cy, rx, ry } i porträttets koordinater
//   portraitBox       -> porträttets mått (viewBox)
//   photoFrame(hole)  -> den ruta som spelarens foto fyller (hålets omslutande ruta)
//   holeContains(h,x,y) -> om en punkt ligger i hålet
// Varje nisse har egen hålform och eget läge, så riktiga målade bilder kan bytas in utan kodändring.

describe('holeFor', () => {
  test('varje nisse har ett avlångt (oval) hål som ryms inom porträttet', () => {
    for (let n = 1; n <= 30; n++) {
      const hole = holeFor('N' + String(n).padStart(2, '0'))
      expect(hole.shape).toBe('ellipse')
      expect(hole.ry).toBeGreaterThan(hole.rx)
      expect(hole.cx - hole.rx).toBeGreaterThanOrEqual(0)
      expect(hole.cx + hole.rx).toBeLessThanOrEqual(portraitBox.width)
      expect(hole.cy - hole.ry).toBeGreaterThanOrEqual(0)
      expect(hole.cy + hole.ry).toBeLessThanOrEqual(portraitBox.height)
    }
  })

  test('okänt id ger standardhålet i stället för att krascha', () => {
    expect(holeFor('okänd')).toEqual(holeFor('N01'))
  })
})

describe('photoFrame', () => {
  test('fotots ruta är hålets omslutande ruta, aldrig bredare eller högre än hålet', () => {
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
