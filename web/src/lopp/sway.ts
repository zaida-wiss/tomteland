import type { Body, Phase } from '../skridsko/motion'

// Skridskoloppet (#1107): åt vilken sida spelaren lutar, ur kroppens mitt i kamerabilden. Utslaget mäts mot kroppens bredd,
// så att man inte behöver nå bildens kanter, och det gör inget hur långt bort man står.
export type Side = 'left' | 'right' | 'mid'
export type Trouble = 'small' | 'unseen'

/** Så långt ut, i kroppsbredder, för att det ska vara en sida, och så nära mitten för att det ska vara mitten igen. */
const OUT = .15
const BACK = .07
/** Så mycket fram och tillbaka som visar att spelaren försöker. */
const TRYING = .08
/** Så länge utan skär innan orsaken sägs. */
const QUIET = 3000
/** Hur fort utgångsläget följer med när man står i mitten, per bild. */
const FOLLOW = .02

export function createSway() {
  let base: { center: number, wide: number } | undefined
  let side: Side = 'mid'
  let stride: { side: Side, at: number } | undefined
  let recent: { dx: number, at: number }[] = []

  function update(time: number, found: { phase: Phase, body?: Body }): { side: Side, trouble?: Trouble } {
    stride ??= { side: 'mid', at: time }
    const body = found.phase === 'ready' ? found.body : undefined
    const stuck = () => time - stride!.at > QUIET
    if (!body) {
      side = 'mid'
      recent = []
      // Medan man går ur bild för att kameran ska lära sig rummet är inget fel.
      return { side, ...found.phase !== 'empty' && stuck() && { trouble: 'unseen' as const } }
    }
    base ??= { center: body.center, wide: body.right - body.left + 1 }
    // Bilden är inte spegelvänd: spelarens vänster är bildens höger.
    const dx = (body.center - base.center) / base.wide
    const next: Side = dx > OUT ? 'left' : dx < -OUT ? 'right' : Math.abs(dx) < BACK ? 'mid' : side
    if (next !== 'mid' && next !== side && next !== stride.side) stride = { side: next, at: time }
    side = next
    if (side === 'mid') base.center += (body.center - base.center) * FOLLOW
    recent = [...recent.filter(r => time - r.at < QUIET), { dx, at: time }]
    const span = Math.max(...recent.map(r => r.dx)) - Math.min(...recent.map(r => r.dx))
    return { side, ...side === 'mid' && stuck() && span > TRYING && { trouble: 'small' as const } }
  }
  return { update }
}
