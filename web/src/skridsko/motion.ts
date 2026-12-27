// Skridskoåkningen (#1016): tolkar kamerabilden i mobilen. Ingen AI-modell och ingen tjänst: bilden jämförs med en bild av
// det tomma rummet, och det som skiljer är den som åker. Bilden lämnar aldrig mobilen. Bara rörelserna skickas.
export type Move = 'push' | 'jump' | 'duck' | 'left' | 'right'
/** `empty`: väntar på en bild utan någon. `stand`: väntar på att någon står still. `ready`: rörelser känns igen. */
export type Phase = 'empty' | 'stand' | 'ready'
export type Body = { top: number, bottom: number, center: number, spread: number }

/** Så länge man har på sig att gå ur bild. */
export const EMPTY_WAIT = 5000
const STILL = 1500
const GAP = 300
/** Så mycket en punkt måste skilja sig från det tomma rummet, i gråskala 0–255. */
const CHANGED = 30

// Ljuset i hela rummet kan ändras. Medianskillnaden räknas bort, så att bara det som avviker från resten blir kvar.
function silhouette(frame: Uint8Array, background: Uint8Array) {
  const counts = new Uint32Array(511)
  for (let i = 0; i < frame.length; i++) counts[frame[i]! - background[i]! + 255]!++
  let offset = 0
  for (let seen = 0; offset < 511 && (seen += counts[offset]!) * 2 < frame.length; offset++);
  offset -= 255
  const mask = new Uint8Array(frame.length)
  for (let i = 0; i < frame.length; i++) mask[i] = Math.abs(frame[i]! - background[i]! - offset) > CHANGED ? 1 : 0
  return mask
}

/** Kroppens mått, eller inget när det som syns är för litet för att vara en människa. */
function measure(mask: Uint8Array, width: number, height: number): Body | undefined {
  let top = -1, bottom = -1, area = 0, sum = 0
  for (let y = 0; y < height; y++) {
    let row = 0, rowSum = 0
    for (let x = 0; x < width; x++) if (mask[y * width + x]) { row++; rowSum += x }
    // En ensam punkt är brus.
    if (row < 2) continue
    if (top < 0) top = y
    bottom = y
    area += row
    sum += rowSum
  }
  if (area < width * height * .04 || bottom - top < height * .25) return
  // Benens bredd: det yttersta till vänster och höger i kroppens nedersta fjärdedel.
  let left = width, right = -1
  for (let y = Math.ceil(bottom - (bottom - top) * .25); y <= bottom; y++) {
    for (let x = 0; x < width; x++) if (mask[y * width + x]) { left = Math.min(left, x); right = Math.max(right, x) }
  }
  return { top, bottom, center: sum / area + .5, spread: right - left + 1 }
}

function posture(body: Body, stand: Body, width: number): Record<Move, boolean> {
  const tall = stand.bottom - stand.top
  const jump = body.bottom < stand.bottom - tall * .08 && body.top < stand.top - tall * .05
  const duck = body.top > stand.top + tall * .2 && body.bottom >= stand.bottom - tall * .08
  const upright = !jump && !duck
  return {
    jump, duck,
    // Bilden är inte spegelvänd: spelarens vänster är bildens höger.
    left: upright && body.center > stand.center + width * .15,
    right: upright && body.center < stand.center - width * .15,
    push: upright && body.spread > stand.spread * 1.5 && body.spread > stand.spread + width * .06
  }
}

export function createDetector(width: number, height: number) {
  let started: number | undefined
  let background: Uint8Array | undefined
  let stand: Body | undefined
  let candidate: { body: Body, since: number } | undefined
  // En rörelse räknas en gång: efter två bilder i rad, och inte igen förrän man har släppt den.
  const seen: Partial<Record<Move, number>> = {}
  const last: Partial<Record<Move, number>> = {}

  function update(frame: Uint8Array, time: number): { phase: Phase, moves: Move[], mask?: Uint8Array, body?: Body } {
    started ??= time
    if (!background) {
      if (time - started < EMPTY_WAIT) return { phase: 'empty', moves: [] }
      background = frame.slice()
    }
    const mask = silhouette(frame, background)
    const body = measure(mask, width, height)
    if (!stand) {
      if (!body) candidate = undefined
      else if (!candidate || (['top', 'bottom', 'center'] as const).some(key => Math.abs(body[key] - candidate!.body[key]) > 2)) candidate = { body, since: time }
      else if (time - candidate.since >= STILL) stand = body
      return { phase: stand ? 'ready' : 'stand', moves: [], mask, body }
    }
    const now = body && posture(body, stand, width)
    const moves: Move[] = []
    for (const move of ['push', 'jump', 'duck', 'left', 'right'] as const) {
      if (!now?.[move]) { delete seen[move]; continue }
      seen[move] = (seen[move] ?? 0) + 1
      if (seen[move] !== 2 || time - (last[move] ?? -GAP) < GAP) continue
      last[move] = time
      moves.push(move)
    }
    return { phase: 'ready', moves, mask, body }
  }
  return { update }
}
