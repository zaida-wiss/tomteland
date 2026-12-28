import { describe, expect, it } from 'vitest'
import { createFollower } from './follow'

// Ägaren 2026-12-28 (#1159): ”framförallt hoppa och ducka är svårt”, ”även om vissa kroppsdelar inte syns i bild hela tiden,
// som tex huvud eller fötter”. Litet rum, liggande webbkamera, ofta bara överkroppen. Påhittade bildrutor in, rörelser ut.
const W = 64, H = 48
type Body = { x?: number, down?: number, nod?: number, lift?: number, crouch?: number, arm?: -1 | 0 | 1, leg?: -1 | 0 | 1 }
/** `top`: huvudets översta rad i vila, under noll när huvudet är utanför bild. `feet`: fötternas rad, över H när de inte syns. */
type Who = { top: number, feet: number, half: number, wall?: [number, number], clothes?: number }

function frame(who: Who, { x = 32, down = 0, nod = 0, crouch = 0, arm = 0, leg = 0 }: Body, seed: number) {
  const { top, feet, half, wall = [190, 190], clothes = 40 } = who
  const pixels = new Uint8Array(W * H)
  for (let i = 0; i < pixels.length; i++) pixels[i] = (i % W < W / 2 ? wall[0] : wall[1]) + (i * 7 + seed * 5) % 7 - 3
  const box = (l: number, r: number, t: number, b: number) => {
    for (let y = Math.max(0, t); y < Math.min(H, b); y++) for (let p = Math.max(0, l); p < Math.min(W, r); p++) pixels[y * W + p] = clothes
  }
  // En huk sänker det översta, medan fötterna står kvar. Ett hopp (down under noll) flyttar allt.
  const head = top + down + crouch, size = Math.round(half * .9), neck = head + size
  box(x - Math.round(half / 2), x + Math.round(half / 2), head + nod, neck + nod)
  box(x - half, x + half, neck, feet + down)
  if (arm) box(arm > 0 ? x + half : x - half - 16, arm > 0 ? x + half + 16 : x - half, neck + 2, neck + 6)
  if (leg) for (let y = 34; y < 46; y++) { const at = Math.round(x + leg * (half + (y - 34) * 1.3)); box(at - 2, at + 2, y, y + 1) }
  return pixels
}

function watch(who: Who) {
  const follower = createFollower(W, H)
  let time = 0, seed = 0
  return (pose: Body | ((i: number) => Body), ms: number) => {
    const events: string[] = []
    const same: string[] = []
    let i = 0
    for (const end = time + ms; time < end; time += 50, i++) {
      const found = follower.update(frame(who, typeof pose === 'function' ? pose(i) : pose, seed++), time)
      if (found.jump) events.push('jump')
      if (found.duck) events.push('duck')
      if (found.same) same.push(found.same)
    }
    return { events, same }
  }
}

const WHO: [string, Who][] = [
  ['hela kroppen', { top: 8, feet: 44, half: 5 }],
  ['fötterna utanför', { top: 8, feet: 90, half: 9 }],
  ['huvudet utanför', { top: -8, feet: 44, half: 11 }],
  ['huvud och fötter utanför', { top: -6, feet: 90, half: 12 }],
  ['nära kameran', { top: 6, feet: 90, half: 18 }],
  ['mörk sida', { top: 8, feet: 90, half: 9, wall: [58, 190], clothes: 38 }],
  ['mörk vägg och mörka kläder', { top: 8, feet: 90, half: 9, wall: [62, 62], clothes: 42 }]
]

describe.each(WHO)('%s', (_, who) => {
  it('hoppar med ett litet hopp', () => {
    const hold = watch(who)
    hold({}, 1500)
    expect(hold({ down: -3 }, 300).events).toContain('jump')
  })

  it('duckar', () => {
    const hold = watch(who)
    hold({}, 1500)
    expect(hold({ crouch: 9 }, 400).events).toContain('duck')
  })

  it('duckar djupt', () => {
    const hold = watch(who)
    hold({}, 1500)
    expect(hold(i => ({ crouch: Math.min(18, (i + 1) * 4) }), 500).events).toContain('duck')
  })
})

describe('mitt i åket, utan att ha stått still', () => {
  const who: Who = { top: 8, feet: 90, half: 9 }
  // Skär: man gungar från sida till sida hela tiden.
  const skate = (i: number) => ({ x: 32 + Math.round(8 * Math.sin(i / 4)) })

  it.each<[string, Body]>([['hoppar', { down: -4 }], ['duckar', { crouch: 12 }]])('%s', (name, move) => {
    const hold = watch(who)
    hold({}, 1500)
    hold(skate, 3000)
    expect(hold({ x: 39, ...move }, 500).events).toContain(name === 'hoppar' ? 'jump' : 'duck')
  })

  it('räknas också för den som aldrig har stått still', () => {
    const hold = watch(who)
    hold(skate, 3000)
    expect(hold({ x: 32, crouch: 12 }, 500).events).toContain('duck')
  })

  it('ger inget för bara skären', () => {
    const hold = watch(who)
    hold({}, 1500)
    expect(hold(skate, 4000).events).toEqual([])
  })
})

describe('räknas inte', () => {
  const near: Who = { top: 6, feet: 90, half: 16 }
  it.each<[string, Body | ((i: number) => Body)]>([
    ['en nick', { nod: 3 }], ['upprepade nickar', i => ({ nod: i % 8 < 4 ? 3 : 0 })], ['att stå still', {}]
  ])('%s', (_, pose) => {
    const hold = watch(near)
    hold({}, 1500)
    expect(hold(pose, 2000).events).toEqual([])
  })

  // Närmare kameran: allt blir större runt bildens mitt.
  it('att gå närmare kameran', () => {
    const follower = createFollower(W, H)
    const events: string[] = []
    for (let i = 0; i < 100; i++) {
      const scale = 1 + Math.min(1, Math.max(0, i - 30) / 40)
      const found = follower.update(frame({ top: Math.round(24 - 14 * scale), feet: 90, half: Math.round(8 * scale) }, {}, i), i * 50)
      if (found.jump || found.duck) events.push(found.jump ? 'jump' : 'duck')
    }
    expect(events).toEqual([])
  })
})

// Svängen får inte kräva fötter som inte syns, också om kameran en gång trott sig se ett ben.
describe('sväng när benen inte längre syns', () => {
  it.each([[-1, 'right'], [1, 'left']] as const)('armen åt sidan %s räcker', (dir, side) => {
    const hold = watch({ top: 8, feet: 90, half: 6 })
    hold({}, 1000)
    hold({ arm: 1, leg: -1 }, 600)
    hold({}, 3000)
    expect(hold({ arm: dir }, 1200).same.filter(s => s === side).length).toBeGreaterThan(18)
  })
})
