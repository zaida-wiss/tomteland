import { describe, expect, it } from 'vitest'
import { createFollower } from './follow'

// Skridskoloppet (#1143): bilder in, skär ut. Ingen tom bild först, och ingen helkropp behövs.
const W = 64, H = 48
type Pose = { x?: number, near?: boolean, arms?: number }
function frame({ x = 32, near = false, arms = 0 }: Pose, light = 0, noise = 0, seed = 0) {
  const pixels = new Uint8Array(W * H)
  for (let i = 0; i < pixels.length; i++) pixels[i] = 190 + light + (noise ? (i * 7 + seed * 5) % (noise * 2 + 1) - noise : 0)
  const box = (l: number, r: number, t: number, b: number) => {
    for (let y = Math.max(0, t); y < Math.min(H, b); y++) for (let p = Math.max(0, l); p < Math.min(W, r); p++) pixels[y * W + p] = 40 + light
  }
  // Nära kameran syns bara huvud och axlar, och kroppen går ut i nederkanten.
  if (near) { box(x - 9, x + 9, 6, 26); box(x - 22, x + 22, 26, 48) }
  else { box(x - 3, x + 3, 5, 12); box(x - 6, x + 6, 12, 43) }
  if (arms) { box(x - 6 - arms, x - 6, 14, 17); box(x + 6, x + 6 + arms, 14, 17) }
  return pixels
}

/** Spelar upp en pose per bild, 20 bilder i sekunden. */
function play(pose: (step: number) => Pose, seconds: number, light: (step: number) => number = () => 0, noise = 0) {
  const follower = createFollower(W, H)
  const sides: string[] = []
  let strides = 0, last = 'mid'
  for (let step = 0; step < seconds * 20; step++) {
    const { side } = follower.update(frame(pose(step), light(step), noise, step), step * 50)
    sides.push(side)
    if (side !== 'mid' && side !== last) { strides++; last = side }
  }
  return { strides, sides }
}
/** Gungar mjukt `reach` punkter åt varje håll, ett varv på 1,2 sekunder. */
const swaying = (reach: number, more: Pose = {}, middle = 32) => (step: number) => ({ ...more, x: Math.round(middle + reach * Math.sin(step / 24 * 2 * Math.PI)) })

describe('gungningen ger skär utan kalibrering', () => {
  it('räknar den som står i bild redan från första bilden', () => {
    expect(play(swaying(6), 6).strides).toBeGreaterThanOrEqual(8)
  })

  it('räknar den som sitter nära kameran med bara överkroppen i bild', () => {
    expect(play(swaying(6, { near: true }), 6).strides).toBeGreaterThanOrEqual(8)
  })

  it('räknar en liten gungning, och vid sidan av bildens mitt', () => {
    expect(play(swaying(3, {}, 44), 6).strides).toBeGreaterThanOrEqual(8)
  })

  it('säger vänster när man rör sig mot bildens höger, som är spelarens vänster', () => {
    const { sides } = play(step => ({ x: step < 20 ? 32 : Math.min(48, 32 + step - 20) }), 2)
    expect(sides.at(-1)).toBe('left')
  })

  it.each<[string, Parameters<typeof play>]>([
    ['står stilla i ett brusigt rum', [() => ({}), 6, () => 0, 8]],
    ['tänder lampan', [() => ({}), 6, step => step > 40 ? 40 : 0]],
    ['viftar med båda armarna', [step => ({ arms: step % 10 < 5 ? 14 : 0 }), 6]]
  ])('ger inget för den som %s', (_, args) => {
    expect(play(...args).strides).toBeLessThanOrEqual(1)
  })
})
