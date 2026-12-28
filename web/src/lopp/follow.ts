import type { Side, Trouble } from './sway'

// Skridskoloppet (#1143): var man rör sig, ur skillnaden mot bilden en stund tidigare. Ingen bild av det tomma rummet,
// ingen helkropp och inget avstånd att ställa in: det går att börja gunga direkt, också nära kameran. Ett skär är att man
// vänder, så mitten och ytterlägena lärs av hur spelaren faktiskt rör sig. Allt räknas i mobilen, inga bilder lämnar den.

/** Så många bilder bakåt som jämförs, omkring en femtedels sekund. */
const AGO = 4
/** Så mycket en punkt måste ha ändrats, 0–255, för att inte vara brus. */
const CHANGED = 24
/** Så stor del av bilden som minst och mest ska ha ändrats: mindre är darr, mer är att kameran flyttas. */
const LEAST = .008
const MOST = .6
/** Så stor del av bildens bredd man ska ha vänt tillbaka för att det ska räknas: en liten gungning räcker. */
const TURN = .045
/** Så nära mitten, som del av bredden, för att det ska vara mitten. */
const OUT = .02
/** Så länge efter en rörelse som riktningen gäller. */
const STILL = 700
/** Så länge utan att någon syns innan orsaken sägs. */
const QUIET = 3000

export function createFollower(width: number, height: number) {
  const past: Uint8Array[] = []
  let center: number | undefined
  let started: number | undefined
  // Åt vilket håll man är på väg, hur långt ut man har varit, när man senast rörde sig dit och var man vände sist.
  let heading = 0, far = 0, moved = 0, middle = 0
  const turns: { high?: number, low?: number } = {}

  // En punkt har ett värde (gråskala) eller tre (färg).
  function movement(frame: Uint8Array, before: Uint8Array) {
    const points = width * height, channels = frame.length / points
    // Ljuset i hela rummet kan ändras. Medianskillnaden räknas bort.
    const counts = new Uint32Array(511)
    for (let i = 0; i < frame.length; i++) counts[frame[i]! - before[i]! + 255]!++
    let offset = 0
    for (let seen = 0; offset < 510 && (seen += counts[offset]!) * 2 < frame.length; offset++);
    const changed = new Uint8Array(points)
    for (let i = 0; i < frame.length; i++) if (Math.abs(frame[i]! - before[i]! - offset + 255) > CHANGED) changed[Math.floor(i / channels)] = 1
    let sum = 0, count = 0
    for (let i = 0; i < points; i++) {
      // En punkt utan minst två grannar är brus.
      if (!changed[i] || (changed[i - 1] ?? 0) + (changed[i + 1] ?? 0) + (changed[i - width] ?? 0) + (changed[i + width] ?? 0) < 2) continue
      sum += i % width
      count++
    }
    if (count >= points * LEAST && count <= points * MOST) return sum / count + .5
  }

  function turned(at: number, time: number) {
    if (heading > 0 && at > far || heading < 0 && at < far) {
      if (Math.abs(at - far) > .5) moved = time
      far = at
    }
    const back = heading ? far - at : at - middle
    const way = heading ? (back * heading >= width * TURN ? -heading : 0) : Math.abs(back) >= width * TURN / 2 ? Math.sign(back) : 0
    if (!way) return
    if (heading) turns[heading > 0 ? 'high' : 'low'] = far
    heading = way
    far = at
    moved = time
    if (turns.high !== undefined && turns.low !== undefined) middle = (turns.high + turns.low) / 2
  }

  /** Bilden är inte spegelvänd: spelarens vänster är bildens höger. */
  function update(frame: Uint8Array, time: number): { side: Side, seen: boolean, trouble?: Trouble } {
    started ??= time
    const before = past.length >= AGO ? past.shift() : past[0]
    past.push(frame.slice())
    const found = before && movement(frame, before)
    if (found !== undefined) {
      if (center === undefined) center = middle = far = found
      else center = (center + found) / 2
      turned(center, time)
    }
    if (center === undefined) return { side: 'mid', seen: false, ...time - started > QUIET && { trouble: 'unseen' as const } }
    const way = heading && time - moved < STILL ? heading : Math.abs(center - middle) < width * OUT ? 0 : Math.sign(center - middle)
    return { side: way > 0 ? 'left' : way < 0 ? 'right' : 'mid', seen: true }
  }
  return { update }
}
