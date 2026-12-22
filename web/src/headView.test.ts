import { describe, expect, test } from 'vitest'
import { holeFor, nisseIds, viewBoxFor } from './elfHole'

// Publikt gränssnitt: viewBoxFor(id, 'head') visar bara ansiktet, centrerat på hålet (spelarpanelen, #260).
describe('head', () => {
  test('kvadratisk ruta runt ansiktet, för alla nissar', () => {
    for (const id of nisseIds) {
      const hole = holeFor(id)
      const box = viewBoxFor(id, 'head')
      expect(box.width).toBe(box.height)
      expect(box.x + box.width / 2).toBeCloseTo(hole.cx, 0)
      expect(box.width).toBeLessThanOrEqual(Math.max(hole.rx, hole.ry) * 4)
      expect(box.y).toBeLessThan(hole.cy - hole.ry * 2) // plats för luva och öron
      expect(box.y + box.height).toBeGreaterThanOrEqual(hole.cy + hole.ry)
    }
  })
})
