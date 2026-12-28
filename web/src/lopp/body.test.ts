import { describe, expect, it } from 'vitest'
import { createFollower } from './follow'
import { createSteps, createTurn, HINDER_STEPS, LOPP_STEPS, TURN_HOLD } from './steps'

// #1159: armbredd, hopp, duck och sväng. Bilder in, besked ut. Ingen tom bild och ingen helkropp.
const W = 64, H = 48
type Pose = { feet?: number, half?: number, arms?: number, down?: number, nod?: number, near?: boolean, x?: number }
function frame({ arms = 0, down = 0, nod = 0, near = false, x = 32, feet }: Pose) {
  const pixels = new Uint8Array(W * H).fill(190)
  const box = (l: number, r: number, t: number, b: number) => {
    for (let y = Math.max(0, t); y < Math.min(H, b); y++) for (let p = Math.max(0, l); p < Math.min(W, r); p++) pixels[y * W + p] = 40
  }
  const wide = near ? 16 : 5, head = near ? 8 : 3, top = near ? 8 : 8, neck = near ? 26 : 15
  box(x - head, x + head, top + down + nod, neck + down + nod)
  box(x - wide, x + wide, neck + down, feet === undefined ? H : feet + down)
  if (arms) { box(x - arms, x - wide, neck + down, neck + down + 4); box(x + wide, x + arms, neck + down, neck + down + 4) }
  return pixels
}

function watch() {
  const follower = createFollower(W, H)
  let time = 0
  const hold = (pose: Pose, ms: number) => {
    const events: string[] = []
    let last!: ReturnType<typeof follower.update>
    for (const end = time + ms; time < end; time += 50) {
      last = follower.update(frame(pose), time)
      if (last.jump) events.push('jump')
      if (last.duck) events.push('duck')
    }
    return { events, last }
  }
  return { hold, follower }
}

describe('strecken ställs in efter armarna', () => {
  it.each([['ett litet barn', 16], ['en vuxen', 26], ['nära kameran', 30]])('sätter sidostrecken vid armbågarna för %s', (_, half) => {
    const { hold, follower } = watch()
    hold({}, 1500)
    const span = hold({ arms: half }, 800).last.span!
    expect(span).toBeGreaterThan(half - 4)
    expect(span).toBeLessThan(half + 4)
    follower.calibrate(span)
    const { arm, leg } = hold({}, 200).last.lines
    expect(arm).toBeGreaterThan(half * .45 / W)
    expect(arm).toBeLessThan(half * .7 / W)
    // Benen når inte lika långt som armarna.
    expect(leg).toBeLessThan(arm)
  })

  it('har ett standardmått tills armarna har mätts', () => {
    const { arm, leg } = watch().hold({}, 500).last.lines
    expect([arm, leg]).toEqual([.22, .19])
  })
})

describe('hopp över grönt och duck under gult', () => {
  it.each([['långt bort', false], ['nära kameran, bara överkroppen', true]])('%s', (_, near) => {
    const { hold } = watch()
    hold({ near }, 1500)
    expect(hold({ near, down: -5 }, 400).events).toEqual(['jump'])
    expect(hold({ near }, 1000).events).toEqual([])
    expect(hold({ near, down: 7 }, 400).events).toEqual(['duck'])
    expect(hold({ near }, 1000).events).toEqual([])
  })

  it.each<[string, Pose]>([['nickar', { near: true, nod: 3 }], ['går åt sidan', { x: 42 }], ['sträcker ut armarna', { arms: 24 }]])('ger inget för den som %s', (_, pose) => {
    const { hold } = watch()
    hold({ near: pose.near }, 1500)
    expect(hold(pose, 800).events).toEqual([])
  })
})

// Ägaren 2026-12-28: ”hoppa över linjen är alldeles för högt, den ska vara nära marken”.
describe('hopplinjen ligger nära golvet', () => {
  it.each([['vid fötterna', 38], ['längre ned', 45]])('sätts efter fötternas läge, %s', (_, feet) => {
    const { hold } = watch()
    hold({ feet }, 500)
    hold({ feet, x: 40 }, 500)
    expect(hold({ feet }, 1500).last.lines.floor).toBeCloseTo(feet / H, 1)
  })

  it('flyttas inte upp av att bara armarna rör sig', () => {
    const { hold } = watch()
    hold({}, 500)
    expect(hold({ arms: 24 }, 300).last.lines.floor).toBeGreaterThanOrEqual(.95)
  })

  it('ligger vid bildens nederkant när fötterna inte syns', () => {
    const { hold } = watch()
    hold({}, 500)
    hold({ x: 40 }, 500)
    expect(hold({}, 1500).last.lines.floor).toBeGreaterThanOrEqual(.95)
  })

  it.each<[string, Pose, number]>([
    ['ett barn långt bort', { feet: 40 }, 16], ['en vuxen långt bort', { feet: 44 }, 26],
    ['ett barn nära kameran', { near: true }, 20], ['en vuxen nära kameran', { near: true }, 30]
  ])('räknar ett litet hopp för %s', (_, pose, half) => {
    const { hold, follower } = watch()
    follower.calibrate(half)
    hold(pose, 1500)
    expect(hold({ ...pose, down: -2 }, 400).events).toEqual(['jump'])
  })
})

describe('sväng genom att stanna länge på sidan', () => {
  it('svänger först efter en lång stund, en gång, och inte förrän man varit i mitten igen', () => {
    const turn = createTurn()
    expect(turn.update(0, 'left')).toEqual({ charge: 0 })
    expect(turn.update(TURN_HOLD / 2, 'left')).toEqual({ charge: .5, side: 'left' })
    expect(turn.update(TURN_HOLD, 'left').turn).toBe('left')
    expect(turn.update(TURN_HOLD * 3, 'left').turn).toBeUndefined()
    turn.update(TURN_HOLD * 3 + 100, 'mid')
    turn.update(TURN_HOLD * 3 + 200, 'right')
    expect(turn.update(TURN_HOLD * 4 + 300, 'right').turn).toBe('right')
  })

  it('ett vanligt skär svänger inte', () => {
    const turn = createTurn()
    const turns = Array.from({ length: 40 }, (_, i) => turn.update(i * 100, i % 8 < 4 ? 'left' : 'right').turn)
    expect(turns.filter(Boolean)).toEqual([])
  })
})

describe('gröna steg i båda banorna', () => {
  it('börjar likadant: strecket och armarna, sedan banans egna rörelser', () => {
    expect(LOPP_STEPS.map(s => s.id)).toEqual(['mitt', 'armar', 'hoger', 'vanster'])
    expect(HINDER_STEPS.map(s => s.id)).toEqual(['mitt', 'armar', 'hoppa', 'ducka', 'vanster', 'hoger'])
  })

  it('går vidare när varje sak är gjord', () => {
    const steps = createSteps(HINDER_STEPS)
    let time = 0
    for (const done of ['mitt', 'armar', 'hoppa', 'ducka', 'vanster', 'hoger'] as const) expect(steps.update(time += 100, true, [done]).step).toBe(HINDER_STEPS.findIndex(s => s.id === done) + 1)
  })

  // Ägaren 2026-12-28: testerna är obligatoriska, ”innan man får trycka redo”.
  it('inställningen fastnar aldrig, men rörelserna måste göras, och någon måste synas', () => {
    const steps = createSteps(LOPP_STEPS)
    expect(steps.update(60000, false, []).step).toBe(0)
    expect(steps.update(66100, true, []).step).toBe(1)
    const next = steps.update(75000, true, [])
    expect(next.step).toBe(2)
    expect(next.note).toMatch(/överkroppen|vanligt mått/)
    for (const time of [96000, 600000]) expect(steps.update(time, true, [])).toMatchObject({ step: 2, hint: expect.any(String), remaining: ['höger', 'vänster'] })
    expect(steps.update(600100, true, ['hoger'])).toMatchObject({ step: 3, remaining: ['vänster'] })
    expect(steps.update(600200, true, ['vanster'])).toMatchObject({ step: 4, remaining: [] })
  })

  it('den som redan har klarat testet börjar efter det', () => {
    expect(createSteps(HINDER_STEPS, HINDER_STEPS.length).update(0, false, [])).toMatchObject({ step: 6, remaining: [] })
  })
})

// Ägaren 2026-12-28: ”små barn får gå närmare kameran för att nå ut till sidorna”.
describe('tipset till den som inte når ut', () => {
  it.each([[LOPP_STEPS, 2], [LOPP_STEPS, 3], [HINDER_STEPS, 4], [HINDER_STEPS, 5]])('säger att man kan gå närmare', (steps, at) => {
    const guide = createSteps(steps, at)
    guide.update(0, true, [])
    expect(guide.update(8000, true, []).hint).toContain('Når du inte ut? Gå närmare.')
  })
})

describe('strecken på skärmen', () => {
  it('går så långt som mätningen räknar arm och ben', () => {
    const { lines } = createFollower(64, 48).update(new Uint8Array(64 * 48), 0)
    expect(lines).toMatchObject({ armTo: .6, legFrom: .65, from: .5 })
  })
})
