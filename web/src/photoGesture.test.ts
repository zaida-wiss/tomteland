import { describe, expect, it } from 'vitest'
import { gesture, start } from './photoGesture'

describe('fingerstyrning av egen bild', () => {
  it('ett finger flyttar bilden', () => {
    expect(gesture(start, [{ x: 0, y: 0 }], [{ x: 10, y: -5 }], 2)).toEqual({ zoom: 1, turn: 0, shift: { x: 20, y: -10 } })
  })
  it('två fingrar isär och ihop zoomar inom gränserna', () => {
    const two = (d: number) => [{ x: -d, y: 0 }, { x: d, y: 0 }]
    expect(gesture(start, two(10), two(20), 1).zoom).toBe(2)
    expect(gesture({ ...start, zoom: 2 }, two(20), two(10), 1).zoom).toBe(1)
    expect(gesture(start, two(10), two(100), 1).zoom).toBe(3)
    expect(gesture(start, two(10), two(2), 1).zoom).toBe(1)
  })
  it('två fingrar som vrids vrider bilden', () => {
    const next = gesture(start, [{ x: -10, y: 0 }, { x: 10, y: 0 }], [{ x: 0, y: -10 }, { x: 0, y: 10 }], 1)
    expect(next.turn).toBeCloseTo(90)
    expect(next.zoom).toBeCloseTo(1)
  })
  it('vridningen hoppar inte när vinkeln passerar 180 grader', () => {
    const at = (deg: number) => {
      const r = deg * Math.PI / 180
      return [{ x: 0, y: 0 }, { x: Math.cos(r) * 10, y: Math.sin(r) * 10 }]
    }
    expect(gesture(start, at(175), at(-175), 1).turn).toBeCloseTo(10)
  })
})
