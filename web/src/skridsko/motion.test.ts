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
