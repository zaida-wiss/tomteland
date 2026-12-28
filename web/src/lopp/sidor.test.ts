import { describe, expect, it } from 'vitest'
import { createFollower } from './follow'

// Ägaren 2026-12-28: ”höger sida svarar inte lika bra”. Vänster och höger ska mätas lika, också med mörk vägg på ena sidan
// och för den som inte står exakt i bildens mitt. Bilden är inte spegelvänd: bildens vänstra halva är spelarens högra sida.
const W = 64, H = 48
const BRIGHT = 190, DARK = 60, CLOTHES = 40
type Wall = { left: number, right: number }
type Pose = { x?: number, arm?: -1 | 0 | 1, leg?: -1 | 0 | 1, arms?: number }

function frame({ x = 32, arm = 0, leg = 0, arms = 0 }: Pose, wall: Wall, seed = 0, noise = 3) {
  const pixels = new Uint8Array(W * H)
  for (let i = 0; i < pixels.length; i++) pixels[i] = (i % W < W / 2 ? wall.left : wall.right) + (i * 7 + seed * 5) % (noise * 2 + 1) - noise
  const box = (l: number, r: number, t: number, b: number) => {
    for (let y = t; y < b; y++) for (let p = Math.max(0, l); p < Math.min(W, r); p++) pixels[y * W + p] = CLOTHES
  }
  box(x - 3, x + 3, 5, 12)
  box(x - 6, x + 6, 12, 43)
  if (arm) box(arm > 0 ? x + 6 : x - 22, arm > 0 ? x + 22 : x - 6, 14, 18)
  if (arms) { box(x - arms, x - 6, 14, 18); box(x + 6, x + arms, 14, 18) }
  if (leg) for (let y = 34; y < 46; y++) {
    const at = Math.round(x + leg * (4 + (y - 34) * 1.3))
    box(at - 2, at + 2, y, y + 1)
  }
  return pixels
}

function watch(wall: Wall) {
  const follower = createFollower(W, H)
  let time = 0
  const hold = (pose: Pose, ms: number, noise?: number) => {
    const strokes: string[] = []
    let last!: ReturnType<typeof follower.update>
    for (const end = time + ms; time < end; time += 50) {
      last = follower.update(frame(pose, wall, time / 50, noise), time)
      if (last.stroke) strokes.push(last.stroke)
    }
    return { strokes, last }
  }
  return { hold, follower }
}

const WALLS: [string, Wall][] = [
  ['jämnt ljust', { left: BRIGHT, right: BRIGHT }],
  ['mörk vägg bakom spelarens högra sida', { left: DARK, right: BRIGHT }],
  ['mörk vägg bakom spelarens vänstra sida', { left: BRIGHT, right: DARK }],
  ['mörkt på båda sidor', { left: DARK, right: DARK }]
]

describe.each(WALLS)('%s', (_, wall) => {
  it('mäter armarna', () => {
    const { hold } = watch(wall)
    hold({}, 1500)
    const { span, spanAt } = hold({ arms: 20 }, 800).last
    expect(span).toBeGreaterThan(18)
    expect(span).toBeLessThan(22)
    expect(spanAt).toBeCloseTo(32, -0.5)
  })

  it('ger lika många diagonala skär åt båda håll', () => {
    const { hold } = watch(wall)
    hold({}, 2000)
    const strokes: string[] = []
    for (let i = 0; i < 6; i++) for (const pose of [{ arm: 1, leg: -1 }, {}, { arm: -1, leg: 1 }, {}] as Pose[]) strokes.push(...hold(pose, 400).strokes)
    expect(strokes.length).toBeGreaterThanOrEqual(10)
    expect(Math.abs(strokes.filter(s => s === 'left').length - strokes.filter(s => s === 'right').length)).toBeLessThanOrEqual(1)
  })

  it.each([-1, 1] as const)('visar arm och ben som hålls ute åt %i tillräckligt länge för en sväng', side => {
    const { hold } = watch(wall)
    hold({}, 2000)
    const { last } = hold({ arm: side, leg: side }, 600)
    expect(last.same).toBe(side > 0 ? 'left' : 'right')
  })

  it('ger inget för den som står stilla, inte heller i en brusig bild', () => {
    const { hold } = watch(wall)
    expect(hold({}, 6000).strokes).toEqual([])
    expect(hold({}, 6000, 7).strokes).toEqual([])
  })
})

describe('den som inte står i bildens mitt', () => {
  it.each([26, 38])('får strecken runt kroppen, lika långt åt båda hållen (x = %i)', x => {
    const { hold, follower } = watch({ left: BRIGHT, right: BRIGHT })
    hold({ x }, 1500)
    const { span, spanAt } = hold({ x, arms: 20 }, 800).last
    expect(spanAt).toBeCloseTo(x, -0.5)
    follower.calibrate(span!, spanAt)
    const { lines } = hold({ x }, 1000).last
    expect(lines.from).toBeCloseTo(x / W, 1)
  })
})

describe('tips om en mörk sida', () => {
  it.each<[string, Wall, 'left' | 'right' | undefined]>([
    ['spelarens högra', { left: DARK, right: BRIGHT }, 'right'],
    ['spelarens vänstra', { left: BRIGHT, right: DARK }, 'left'],
    ['ingen när det är jämnt ljust', { left: BRIGHT, right: BRIGHT }, undefined],
    ['ingen när allt är mörkt, då säger lamptipset det', { left: DARK, right: DARK }, undefined]
  ])('säger %s', (_, wall, dim) => {
    expect(watch(wall).hold({}, 500).last.dim).toBe(dim)
  })
})
