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

// Ägaren 2026-12-28: ”ena armen skall vara åt höger samtidigt som benet skall vara åt höger och så tvärt om”.
type Limbs = { arm?: -1 | 0 | 1, leg?: -1 | 0 | 1, near?: boolean, weight?: number }
function skater({ arm = 0, leg = 0, near = false, weight = 0 }: Limbs) {
  const pixels = frame({ x: 32 + weight, near })
  const box = (l: number, r: number, t: number, b: number) => {
    for (let y = t; y < b; y++) for (let p = Math.max(0, l); p < Math.min(W, r); p++) pixels[y * W + p] = 40
  }
  // -1 och 1 är bildens vänster och höger.
  if (arm) box(arm > 0 ? 38 : 10, arm > 0 ? 54 : 26, 14, 18)
  if (leg) for (let y = 34; y < 46; y++) {
    const at = Math.round(32 + leg * (4 + (y - 34) * 1.3))
    box(at - 2, at + 2, y, y + 1)
  }
  return pixels
}
/** Byter pose var 400:e millisekund och samlar skären. */
function skate(poses: Limbs[], rounds = 6) {
  const follower = createFollower(W, H)
  const strokes: string[] = [], kinds: string[] = []
  // Skär som fick full fart, direkt eller när det andra syntes.
  let whole = 0
  let time = 0, last = follower.update(skater({}), 0)
  for (let step = 0; step < 40; step++, time += 50) follower.update(skater({}), time)
  for (let i = 0; i < rounds; i++) {
    for (const pose of poses) {
      for (let step = 0; step < 8; step++, time += 50) {
        last = follower.update(skater(pose), time)
        if (last.kind === 'cross' || last.completed) whole++
        if (last.stroke) { strokes.push(last.stroke); kinds.push(last.kind!) }
      }
    }
  }
  return { strokes, kinds, last, whole }
}

// Ägaren 2026-12-28, senare: ”vänster hand åt vänster, höger ben åt höger och så tvärt om, så man får en snabb fart”.
describe('ett skär är diagonalt: ena handen och andra benet', () => {
  // Bildens höger är spelarens vänster.
  it('vänster hand och höger ben, sedan höger hand och vänster ben, ger full fart och växlar', () => {
    const { strokes, kinds } = skate([{ arm: 1, leg: -1 }, {}, { arm: -1, leg: 1 }, {}])
    expect(strokes.slice(0, 4)).toEqual(['left', 'right', 'left', 'right'])
    expect(strokes.length).toBeGreaterThanOrEqual(10)
    expect(new Set(kinds)).toEqual(new Set(['cross']))
  })

  // #1396: samma rörelse ska ge samma fart, fast handen kommer före benet.
  it('handen först och benet sedan blir också ett helt diagonalt skär', () => {
    const { strokes, whole } = skate([{ arm: 1 }, { arm: 1, leg: -1 }, {}, { arm: -1 }, { arm: -1, leg: 1 }, {}])
    expect(strokes.slice(0, 4)).toEqual(['left', 'right', 'left', 'right'])
    expect(whole).toBe(strokes.length)
  })

  it('bara handen blir aldrig ett helt skär', () => {
    expect(skate([{ arm: 1 }, {}, { arm: -1 }, {}]).whole).toBe(0)
  })

  it('arm och ben åt samma sida räknas för sig, med sidan, så att man kan svänga', () => {
    const { kinds, last } = skate([{ arm: 1, leg: 1 }], 1)
    expect(kinds).toEqual(['same'])
    expect(last.same).toBe('left')
  })

  it('en ensam hand eller fot ger vanlig fart, så att ingen fastnar', () => {
    for (const limb of ['arm', 'leg'] as const) {
      const { strokes, kinds } = skate([{ [limb]: 1 }, {}, { [limb]: -1 }, {}])
      expect(strokes.length).toBeGreaterThanOrEqual(8)
      expect(new Set(kinds)).toEqual(new Set(['single']))
    }
  })

  it('säger vilken av armen och benet som syns, så att man ser vad som saknas', () => {
    expect(skate([{ arm: 1 }], 1).last).toMatchObject({ arm: 'left', leg: undefined })
    expect(skate([{ leg: -1 }], 1).last).toMatchObject({ arm: undefined, leg: 'right' })
  })

  it('räcker med arm och tyngd åt samma sida när benen inte syns, nära kameran', () => {
    const { strokes, last } = skate([{ near: true, arm: 1, weight: 6 }, { near: true }, { near: true, arm: -1, weight: -6 }, { near: true }])
    expect(last.legs).toBe(false)
    expect(strokes.length).toBeGreaterThanOrEqual(8)
  })

  it.each<[string, Limbs[]]>([
    ['bara står', [{}]],
    ['bara gungar', [{ weight: 5 }, {}, { weight: -5 }, {}]],
    ['slår ut båda armarna på en gång', [{ arm: 1 }, {}]]
  ])('ger inte växlande skär för den som %s', (_, poses) => {
    expect(new Set(skate(poses).strokes).size).toBeLessThanOrEqual(1)
  })
})
