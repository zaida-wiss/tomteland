import { describe, expect, it } from 'vitest'
import { createDetector, EMPTY_WAIT, type Move } from './motion'

// Testgräns: bilder in, rörelser ut. Bilderna är påhittade gråskalerutor av en streckgubbe mot en ljus vägg.
const W = 48, H = 64
type Pose = { x?: number, lift?: number, duck?: number, legs?: number }
function frame(pose?: Pose, light = 0) {
  const pixels = new Uint8Array(W * H).fill(200 + light)
  if (!pose) return pixels
  const { x = 24, lift = 0, duck = 0, legs = 3 } = pose
  const box = (left: number, right: number, top: number, bottom: number) => {
    for (let y = top; y < bottom; y++) for (let px = left; px < right; px++) pixels[y * W + px] = 40 + light
  }
  const feet = 58 - lift
  box(x - 3, x + 3, 12 + duck - lift, 20 + duck - lift)
  box(x - 5, x + 5, 20 + duck - lift, feet - 16)
  box(x - legs - 2, x - legs, feet - 16, feet)
  box(x + legs, x + legs + 2, feet - 16, feet)
  return pixels
}

function setup() {
  const detector = createDetector(W, H)
  let time = 0
  const send = (pose: Pose | undefined, ms: number, light = 0) => {
    const moves: Move[] = []
    let last = detector.update(frame(pose, light), time)
    for (const end = time + ms; time <= end; time += 66) {
      last = detector.update(frame(pose, light), time)
      moves.push(...last.moves)
    }
    return { moves, phase: last.phase }
  }
  const calibrate = () => { send(undefined, EMPTY_WAIT + 200); return send({}, 2000) }
  return { send, calibrate }
}

describe('rörelser ur kamerabilden', () => {
  it('väntar på tom bild, sedan på en stillastående person, och är sedan redo', () => {
    const { send, calibrate } = setup()
    expect(send(undefined, 1000).phase).toBe('empty')
    expect(send(undefined, EMPTY_WAIT).phase).toBe('stand')
    expect(send(undefined, 3000).phase).toBe('stand')
    expect(calibrate().phase).toBe('ready')
  })

  it('står man still händer ingenting', () => {
    const { send, calibrate } = setup()
    calibrate()
    expect(send({}, 2000).moves).toEqual([])
  })

  it.each<[string, Pose, Move]>([
    ['ett hopp', { lift: 8 }, 'jump'],
    ['en duckning', { duck: 16 }, 'duck'],
    ['ett ben ut åt sidan', { legs: 10 }, 'push'],
    // Bilden är inte spegelvänd: spelarens vänster är bildens höger.
    ['ett steg åt vänster', { x: 36 }, 'left'],
    ['ett steg åt höger', { x: 12 }, 'right']
  ])('känner igen %s', (_, pose, move) => {
    const { send, calibrate } = setup()
    calibrate()
    expect(send(pose, 600).moves).toEqual([move])
  })

  it('räknar ett nytt tag först när benen har varit ihop igen', () => {
    const { send, calibrate } = setup()
    calibrate()
    const moves = [{ legs: 10 }, {}, { legs: 10 }, {}, { legs: 10 }].flatMap(pose => send(pose, 500).moves)
    expect(moves).toEqual(['push', 'push', 'push'])
  })

  it('tål att ljuset i rummet ändras', () => {
    const { send, calibrate } = setup()
    calibrate()
    expect(send({}, 1000, 30).moves).toEqual([])
  })

  it('ger inga rörelser när personen går ur bild', () => {
    const { send, calibrate } = setup()
    calibrate()
    expect(send(undefined, 1000).moves).toEqual([])
  })
})

// Ägarens prov på en dator (#1016): liggande kamera, nära, bara huvud och axlar i bild.
function picture(w: number, h: number, boxes: [left: number, right: number, top: number, bottom: number][], right = 0) {
  const pixels = new Uint8Array(w * h).fill(200)
  for (let y = 0; y < h; y++) for (let x = w / 2; x < w; x++) pixels[y * w + x] = 200 + right
  for (const [l, r, top, bottom] of boxes) {
    for (let y = Math.max(0, top); y < Math.min(h, bottom); y++) for (let x = Math.max(0, l); x < Math.min(w, r); x++) pixels[y * w + x] = 40
  }
  return pixels
}
type Boxes = Parameters<typeof picture>[2]
const bust = (x: number, h: number): Boxes => [[x - 7, x + 7, h - 26, h - 14], [x - 15, x + 15, h - 14, h]]
// En hel person mitt i en liggande bild, 48 × 36.
const small = (x = 24, legs = 2): Boxes => [[x - 2, x + 2, 5, 10], [x - 4, x + 4, 10, 22], [x - legs - 2, x - legs, 22, 31], [x + legs, x + legs + 2, 22, 31]]

function camera(w: number, h: number) {
  const detector = createDetector(w, h)
  let time = 0
  const send = (boxes: Boxes | ((step: number) => Boxes), ms: number, right: (part: number) => number = () => 0) => {
    const moves: Move[] = [], phases: string[] = []
    let hint: string | undefined, mode: string | undefined
    for (let step = 0, start = time; time < start + ms; step++, time += 66) {
      const found = detector.update(picture(w, h, typeof boxes === 'function' ? boxes(step) : boxes, right((time - start) / ms)), time)
      moves.push(...found.moves)
      phases.push(found.phase)
      hint = found.hint
      mode = found.mode
    }
    return { moves, phases, phase: phases.at(-1), hint, mode }
  }
  const empty = () => send([], EMPTY_WAIT + 2000)
  return { send, empty }
}

describe('bara hela kroppen godtas', () => {
  // Ersatt 2026-12-28: huvud och axlar ger överkroppsläget. Ett ansikte som fyller bilden godtas fortfarande inte.
  it.each([['liggande', 48, 36], ['stående', 48, 64]])('ett ansikte nära en %s kamera blir aldrig redo och ger inga rörelser', (_, w, h) => {
    const { send, empty } = camera(w, h)
    empty()
    const face = (x: number, top = h - 20): Boxes => [[x - 16, x + 16, top, h - 6], [x - 21, x + 21, h - 6, h]]
    const still = send(face(24), 4000)
    expect(still.phases).not.toContain('ready')
    expect(still.hint).toBe('back')
    expect([h - 16, h - 20, h - 16, h - 20].flatMap(top => send(face(24, top), 700).moves)).toEqual([])
  })

  it('säger åt den som står vid kanten att gå till mitten', () => {
    const { send, empty } = camera(48, 36)
    empty()
    expect(send(small(8), 3000)).toMatchObject({ phase: 'stand', hint: 'middle' })
  })

  it('säger åt den som är för långt bort att gå närmare', () => {
    const { send, empty } = camera(48, 64)
    empty()
    expect(send([[21, 27, 30, 55]], 3000)).toMatchObject({ phase: 'stand', hint: 'closer' })
  })

  it('en hel person framför datorns liggande kamera blir redo och kan röra sig', () => {
    const { send, empty } = camera(48, 36)
    empty()
    expect(send(small(), 2500).phase).toBe('ready')
    expect(send(small(36), 600).moves).toEqual(['left'])
    send(small(), 600)
    expect(send(small(24, 8), 600).moves).toEqual(['push'])
  })

  it('är inte längre redo när någon kommer för nära', () => {
    const { send, empty } = camera(48, 36)
    empty()
    send(small(), 2500)
    const near = send(bust(36, 36), 1000)
    expect(near).toMatchObject({ phase: 'stand', hint: 'back', moves: [] })
    expect(send(small(), 600).phase).toBe('ready')
  })
})

describe('samma rörelse räknas inte om och om igen', () => {
  const ready = () => {
    const eye = camera(48, 36)
    eye.empty()
    eye.send(small(), 2500)
    return eye
  }

  it('flimmer kring gränsen för en sväng ger en sväng', () => {
    const { send } = ready()
    // Två bilder strax över gränsen, en strax under, och så om igen.
    expect(send(step => small(step % 3 === 2 ? 31 : 32), 4000).moves).toEqual(['left'])
  })

  it('en bild där kroppen försvinner släpper inte rörelsen', () => {
    const { send } = ready()
    expect(send(step => step % 6 === 5 ? [] : small(36), 4000).moves).toEqual(['left'])
  })
})

describe('bakgrunden och utgångsläget', () => {
  it('tar inte bakgrunden medan något rör sig i bild', () => {
    const { send } = camera(48, 36)
    const moving = send(step => small(step % 2 ? 12 : 36), EMPTY_WAIT + 3000)
    expect(new Set(moving.phases)).toEqual(new Set(['empty']))
    expect(send([], 2000).phase).toBe('stand')
  })

  it('följer kamerans exponering när bara en del av bilden blir ljusare', () => {
    const { send, empty } = camera(48, 36)
    empty()
    send(small(), 2500)
    const slow = send(small(), 20000, part => Math.round(part * 50))
    expect(slow.moves).toEqual([])
    expect(new Set(slow.phases)).toEqual(new Set(['ready']))
  })

  it('utgångsläget följer med den som sakta flyttar sig', () => {
    const { send, empty } = camera(48, 36)
    empty()
    send(small(), 2500)
    for (let x = 25; x <= 30; x++) expect(send(small(x), 3000).moves).toEqual([])
    expect(send(small(21), 600).moves).toEqual(['right'])
  })
})

// Mörk vägg (#1016): färgbilder, tre värden per punkt.
type Color = [number, number, number]
function room(wall: Color, clothes: Color, boxes: Boxes, noise = 0, seed = 0) {
  const pixels = new Uint8Array(64 * 48 * 3)
  for (let i = 0; i < 64 * 48; i++) {
    const x = i % 64, y = Math.floor(i / 64)
    const body = boxes.some(([l, r, top, bottom]) => x >= l && x < r && y >= top && y < bottom)
    for (let c = 0; c < 3; c++) pixels[i * 3 + c] = (body ? clothes : wall)[c]! + (noise ? (i * 7 + c * 3 + seed * 5) % (noise * 2 + 1) - noise : 0)
  }
  return pixels
}
// En hel person i en liggande bild, 64 × 48: 38 punkter hög. `lift` är hoppets höjd, `duck` hur mycket huvudet sjunker.
function person({ x = 32, lift = 0, duck = 0, legs = 3 } = {}): Boxes {
  return [
    [x - 3, x + 3, 5 + duck - lift, 12 + duck - lift], [x - 5, x + 5, 12 + duck - lift, 28 - lift],
    [x - legs - 2, x - legs, 28 - lift, 43 - lift], [x + legs, x + legs + 2, 28 - lift, 43 - lift]
  ]
}
function inRoom(wall: Color = [200, 200, 200], clothes: Color = [40, 40, 40], noise = 0) {
  const detector = createDetector(64, 48)
  let time = 0, step = 0
  const send = (boxes: Boxes, ms: number) => {
    const moves: Move[] = []
    let phase = ''
    for (const end = time + ms; time < end; time += 50) {
      const found = detector.update(room(wall, clothes, boxes, noise, step++), time)
      moves.push(...found.moves)
      phase = found.phase
    }
    return { moves, phase }
  }
  const ready = (pose = person()) => { send([], EMPTY_WAIT + 2000); return send(pose, 2500).phase }
  return { send, ready }
}

describe('små rörelser inomhus', () => {
  it.each<[string, Parameters<typeof person>[0], Move]>([
    ['ett litet hopp, en tjugondel av kroppens höjd', { lift: 2 }, 'jump'],
    ['ett grunt knäböj', { duck: 6 }, 'duck']
  ])('känner igen %s', (_, pose, move) => {
    const { send, ready } = inRoom()
    ready()
    expect(send(person(pose), 250).moves).toEqual([move])
  })

  it('en punkts darrning är inget hopp och ingen duckning', () => {
    const { send, ready } = inRoom()
    ready()
    expect([1, 0, 1, 0].flatMap(lift => send(person({ lift }), 500).moves)).toEqual([])
    expect([1, 0, 1, 0].flatMap(duck => send(person({ duck }), 500).moves)).toEqual([])
  })
})

describe('mörk vägg', () => {
  it.each<[string, Color, Color]>([
    ['mörka kläder mot en något ljusare mörk vägg', [62, 62, 62], [38, 38, 38]],
    ['blå kläder mot en brun vägg med samma gråton', [75, 45, 30], [30, 45, 120]]
  ])('ser %s', (_, wall, clothes) => {
    const { send, ready } = inRoom(wall, clothes)
    expect(ready()).toBe('ready')
    expect(send(person({ x: 22 }), 500).moves).toEqual(['right'])
  })

  it('bildbrus i ett mörkt rum ger varken kropp eller rörelser', () => {
    const { send, ready } = inRoom([60, 60, 60], [20, 20, 20], 6)
    expect(ready()).toBe('ready')
    expect(send(person(), 3000).moves).toEqual([])
  })
})

describe('vänster och höger är lika', () => {
  it.each([24, 32, 40])('ett lika stort steg åt båda håll räknas när man står vid %i', x => {
    const { send, ready } = inRoom()
    expect(ready(person({ x }))).toBe('ready')
    // Bilden är inte spegelvänd: spelarens vänster är bildens höger.
    expect(send(person({ x: x + 11 }), 500).moves).toEqual(['left'])
    send(person({ x }), 500)
    expect(send(person({ x: x - 11 }), 500).moves).toEqual(['right'])
  })
})

// Litet utrymme (#1057): bara överkroppen syns, även sittande. Liggande bild 64 × 48 nära en datorkamera.
function torso({ x = 32, up = 0, head = {} as { x?: number, down?: number, narrow?: number }, arms = false } = {}): Boxes {
  const { x: turn = 0, down = 0, narrow = 0 } = head
  return [
    [x - 6 + turn + narrow, x + 6 + turn - narrow, 12 - up + down, 27 - up],
    [x - 15, x + 15, 27 - up, 48],
    ...(arms ? [[x - 28, x - 15, 29 - up, 34 - up], [x + 15, x + 28, 29 - up, 34 - up]] as Boxes : [])
  ]
}

describe('överkroppsläget', () => {
  const ready = () => {
    const eye = camera(64, 48)
    eye.empty()
    const found = eye.send(torso(), 3500)
    expect(found).toMatchObject({ phase: 'ready', mode: 'upper' })
    return eye
  }

  it.each<[string, Parameters<typeof torso>[0], Move]>([
    // Bilden är inte spegelvänd: spelarens vänster är bildens höger.
    ['en lutning åt vänster', { x: 40 }, 'left'],
    ['en lutning åt höger', { x: 24 }, 'right'],
    ['att man sträcker upp sig', { up: 5 }, 'jump'],
    ['att man hukar', { up: -6 }, 'duck'],
    ['armarna ut åt sidorna', { arms: true }, 'push']
  ])('känner igen %s', (_, pose, move) => {
    const { send } = ready()
    expect(send(torso(pose), 600).moves).toEqual([move])
  })

  it.each<[string, Parameters<typeof torso>[0]]>([
    ['en nickning', { head: { down: 6 } }],
    ['en huvudvridning', { head: { x: 4, narrow: 2 } }],
    ['ett huvud på sned', { head: { x: -7 } }],
    ['ett lyft huvud', { head: { down: -5 } }]
  ])('räknar inte %s', (_, pose) => {
    const { send } = ready()
    expect([pose, {}, pose, {}].flatMap(p => send(torso(p), 500).moves)).toEqual([])
  })

  it('helkroppsläget går före så fort hela kroppen ryms', () => {
    const { send } = ready()
    expect(send(person(), 3500)).toMatchObject({ phase: 'ready', mode: 'full', moves: [] })
  })

  it('byter till överkroppen först när bara den har synts en stund', () => {
    const { send, empty } = camera(64, 48)
    empty()
    expect(send(person(), 2500)).toMatchObject({ phase: 'ready', mode: 'full' })
    expect(send(torso(), 1000)).toMatchObject({ phase: 'stand', moves: [] })
    expect(send(torso(), 3000)).toMatchObject({ phase: 'ready', mode: 'upper', moves: [] })
  })
})

// #1143: nivålinjer och ljus. Stående bild 48 × 64.
type Skate = { x?: number, lift?: number, duck?: number }
function skater({ x = 24, lift = 0, duck = 0 }: Skate = {}, wall = 200, cloth = 40) {
  const pixels = new Uint8Array(W * H).fill(wall)
  const box = (l: number, r: number, t: number, b: number) => {
    for (let y = Math.max(0, t); y < Math.min(H, b); y++) for (let p = Math.max(0, l); p < Math.min(W, r); p++) pixels[y * W + p] = cloth
  }
  box(x - 3, x + 3, 12 + duck - lift, 20 + duck - lift)
  box(x - 5, x + 5, 20 + duck - lift, 42 - lift)
  box(x - 4, x - 2, 42 - lift, 58 - lift)
  box(x + 2, x + 4, 42 - lift, 58 - lift)
  return pixels
}
function floor(wall = 200, cloth = 40) {
  const detector = createDetector(W, H)
  let time = 0
  const send = (pose: Skate | undefined, ms: number) => {
    const moves: Move[] = []
    let found!: ReturnType<typeof detector.update>
    for (const end = time + ms; time < end; time += 50) {
      found = detector.update(skater(pose ?? { x: -40 }, wall, cloth), time)
      moves.push(...found.moves)
    }
    return { moves, found }
  }
  const ready = (pose: Skate = {}) => { send(undefined, EMPTY_WAIT + 2000); return send(pose, 2500).found.phase }
  return { send, ready }
}

describe('nivålinjer (#1143)', () => {
  it('lägger hopplinjen, ducklinjen och golvet efter spelarens längd', () => {
    const { send, ready } = floor()
    ready()
    const { lines } = send({}, 300).found
    expect(lines!.floor).toBeCloseTo(58 / H, 1)
    expect(lines!.jump).toBeLessThan(lines!.floor!)
    expect(lines!.duck).toBeGreaterThan(12 / H)
  })

  it('hopp är fötterna över hopplinjen, och en nick eller ett steg närmare är inget hopp eller duck', () => {
    const { send, ready } = floor()
    ready()
    expect(send({ duck: 3 }, 500).moves).toEqual([])
    expect(send({ lift: 6 }, 500).moves).toEqual(['jump'])
    send({}, 500)
    expect(send({ duck: 10 }, 500).moves).toEqual(['duck'])
  })
})

describe('ljuset (#1143)', () => {
  const light = (wall: number, cloth: number) => { const { send, ready } = floor(wall, cloth); ready(); return send({}, 300).found.light }
  it('säger till när det är mörkt, när fötterna syns dåligt och inget när det är ljust', () => {
    expect(light(45, 5)).toBe('dark')
    expect(light(150, 125)).toBe('faint')
    expect(light(200, 40)).toBeUndefined()
  })
})
