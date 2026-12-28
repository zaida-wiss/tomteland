// Skridskoåkningen (#1016): tolkar kamerabilden i mobilen. Ingen AI-modell och ingen tjänst: bilden jämförs med en bild av
// det tomma rummet, och det som skiljer är den som åker. Bilden lämnar aldrig mobilen. Bara rörelserna skickas.
export type Move = 'push' | 'jump' | 'duck' | 'left' | 'right'
/** `empty`: väntar på en bild utan någon. `stand`: väntar på att någon står still. `ready`: rörelser känns igen. */
export type Phase = 'empty' | 'stand' | 'ready'
export type Body = { top: number, bottom: number, left: number, right: number, center: number, spread: number }
/** Varför kroppen inte godtas: för nära eller avskuren, vid sidan av mitten, eller för långt bort. */
export type Hint = 'back' | 'middle' | 'closer'

/** Så länge man har på sig att gå ur bild. */
export const EMPTY_WAIT = 5000
const STILL = 1500
const GAP = 300
/** Så länge bilden ska vara stilla innan den får bli bakgrund. */
const QUIET = 1000
/** Längre än så väntar den inte på stillhet: rörlig bakgrund får inte stoppa spelet. */
const LONGEST = EMPTY_WAIT + 3500
/** Hur fort bakgrunden och utgångsläget följer med, per bild. */
const FOLLOW = .05
/** Så stor del av bilden som minst ska skilja för att något ska räknas. */
const SMALL = .04
/** Så mycket en punkt måste skilja sig från det tomma rummet, 0–255. Lägst i en lugn bild, högst i en brusig. */
const LEAST = 16
const MOST = 30

// En punkt har ett värde (gråskala) eller tre (färg). Färg skiljer kläder från en vägg med samma gråton.
// Ljuset i hela rummet kan ändras. Medianskillnaden räknas bort, så att bara det som avviker från resten blir kvar.
function silhouette(frame: Uint8Array, background: ArrayLike<number>, width: number, height: number) {
  const points = width * height, channels = frame.length / points
  const median = (counts: Uint32Array) => {
    let value = 0
    for (let seen = 0; value < counts.length - 1 && (seen += counts[value]!) * 2 < points; value++);
    return value
  }
  const far = new Float32Array(points)
  for (let c = 0; c < channels; c++) {
    const counts = new Uint32Array(511)
    for (let i = c; i < frame.length; i += channels) counts[Math.round(frame[i]! - background[i]!) + 255]!++
    const offset = median(counts) - 255
    for (let i = 0; i < points; i++) far[i] = Math.max(far[i]!, Math.abs(frame[i * channels + c]! - background[i * channels + c]! - offset))
  }
  // Tröskeln följer bildens brus, så att mörka kläder mot en mörk vägg ändå syns.
  const counts = new Uint32Array(256)
  for (let i = 0; i < points; i++) counts[Math.min(255, Math.round(far[i]!))]!++
  const limit = Math.max(LEAST, Math.min(MOST, median(counts) * 4))
  const raw = new Uint8Array(points)
  for (let i = 0; i < points; i++) raw[i] = far[i]! > limit ? 1 : 0
  // En punkt utan minst två grannar är brus.
  return raw.map((on, i) => on && Number(i % width > 0 && raw[i - 1]) + Number(i % width < width - 1 && raw[i + 1]!) + Number(raw[i - width] ?? 0) + Number(raw[i + width] ?? 0) >= 2 ? 1 : 0)
}

/** Kroppens mått, eller inget när det som syns är för litet för att vara en människa. */
function measure(mask: Uint8Array, width: number, height: number): Body | undefined {
  let top = -1, bottom = -1, area = 0, sum = 0
  const columns = new Uint16Array(width)
  for (let y = 0; y < height; y++) {
    let row = 0, rowSum = 0
    for (let x = 0; x < width; x++) if (mask[y * width + x]) { row++; rowSum += x }
    // En ensam punkt är brus.
    if (row < 2) continue
    for (let x = 0; x < width; x++) columns[x]! += mask[y * width + x]!
    if (top < 0) top = y
    bottom = y
    area += row
    sum += rowSum
  }
  if (area < width * height * SMALL || bottom - top < height * .25) return
  let left = 0, right = width - 1
  while (columns[left]! < 2 && left < right) left++
  while (columns[right]! < 2 && right > left) right--
  // Benens bredd: det yttersta till vänster och höger i kroppens nedersta fjärdedel.
  let footLeft = width, footRight = -1
  for (let y = Math.ceil(bottom - (bottom - top) * .25); y <= bottom; y++) {
    for (let x = 0; x < width; x++) if (mask[y * width + x]) { footLeft = Math.min(footLeft, x); footRight = Math.max(footRight, x) }
  }
  return { top, bottom, left, right, center: sum / area + .5, spread: footRight - footLeft + 1 }
}

// Luft ovanför huvudet och under fötterna.
const margin = (height: number) => Math.ceil(height * .03)

/** Utgångsläget godtas bara när hela kroppen syns, står mitt i bilden och är stor nog att avläsa. */
function fault(body: Body, width: number, height: number): Hint | undefined {
  const tall = body.bottom - body.top + 1, wide = body.right - body.left + 1
  // En stående människa är mycket högre än bred. Huvud och axlar är det inte.
  if (body.top < margin(height) || body.bottom >= height - margin(height) || wide > width * .6 || tall < wide * 1.5) return 'back'
  if (tall < height * .45) return 'closer'
  if (Math.abs(body.center - width / 2) > width * .2) return 'middle'
}

// Under spelet får man hoppa, ducka, breda på benen och gå åt sidan. Men fötterna ska synas och man får inte fylla bilden.
function cut(body: Body, width: number, height: number) {
  return body.bottom >= height - margin(height) || body.right - body.left + 1 > Math.min(width * .8, (body.bottom - body.top + 1) * 1.2)
}

// `part` är hur stor del av tröskeln som gäller: hela för att börja en rörelse, hälften för att den inte ska vara släppt.
function posture(body: Body, stand: Body, width: number, part = 1): Record<Move, boolean> {
  const tall = stand.bottom - stand.top
  // Ett litet hopp och ett grunt knäböj räcker, men mer än en punkts darrning.
  const jump = body.bottom < stand.bottom - Math.max(1.5, tall * .045) * part && body.top < stand.top - Math.max(1.5, tall * .035) * part
  const duck = body.top > stand.top + tall * .12 * part && body.bottom >= stand.bottom - tall * .08
  const upright = !jump && !duck
  return {
    jump, duck,
    // Bilden är inte spegelvänd: spelarens vänster är bildens höger.
    left: upright && body.center > stand.center + width * .15 * part,
    right: upright && body.center < stand.center - width * .15 * part,
    push: upright && body.spread > stand.spread * (1 + .5 * part) && body.spread > stand.spread + width * .06 * part
  }
}

const MOVES = ['push', 'jump', 'duck', 'left', 'right'] as const

export function createDetector(width: number, height: number) {
  let started: number | undefined
  let quiet: { frame: Uint8Array, since: number } | undefined
  let background: Float32Array | undefined
  let stand: Body | undefined
  let candidate: { body: Body, since: number } | undefined
  // En rörelse räknas en gång: efter två bilder i rad, och inte igen förrän den har varit släppt i två bilder.
  const seen: Partial<Record<Move, number>> = {}
  const gone: Partial<Record<Move, number>> = {}
  const held: Partial<Record<Move, boolean>> = {}
  const last: Partial<Record<Move, number>> = {}

  function update(frame: Uint8Array, time: number): { phase: Phase, moves: Move[], mask?: Uint8Array, body?: Body, hint?: Hint } {
    started ??= time
    if (!background) {
      // Bakgrunden tas inte förrän bilden har varit stilla en stund.
      const moving = !quiet || silhouette(frame, quiet.frame, width, height).reduce((sum, v) => sum + v, 0) > width * height * SMALL
      if (moving) quiet = { frame: frame.slice(), since: time }
      if (time - started < EMPTY_WAIT || (time - quiet!.since < QUIET && time - started < LONGEST)) return { phase: 'empty', moves: [] }
      background = Float32Array.from(frame)
    }
    const mask = silhouette(frame, background, width, height)
    // Kamerans exponering ändras. Bakgrunden följer med försiktigt, men bara där ingen står.
    const channels = frame.length / mask.length
    for (let i = 0; i < frame.length; i++) if (!mask[Math.floor(i / channels)]) background[i]! += (frame[i]! - background[i]!) * FOLLOW
    const body = measure(mask, width, height)
    if (!stand) {
      const hint = body && fault(body, width, height)
      if (!body || hint) candidate = undefined
      else if (!candidate || (['top', 'bottom', 'center'] as const).some(key => Math.abs(body[key] - candidate!.body[key]) > 2)) candidate = { body, since: time }
      else if (time - candidate.since >= STILL) stand = body
      return { phase: stand ? 'ready' : 'stand', moves: [], mask, body, hint }
    }
    // Syns ingen kropp står allt kvar, så att ett flimmer inte släpper en rörelse.
    if (!body) return { phase: 'ready', moves: [], mask }
    if (cut(body, width, height)) return { phase: 'stand', moves: [], mask, body, hint: 'back' }
    const now = posture(body, stand, width)
    const still = posture(body, stand, width, .5)
    const moves: Move[] = []
    for (const move of MOVES) {
      seen[move] = now[move] ? (seen[move] ?? 0) + 1 : 0
      if (held[move]) {
        gone[move] = still[move] ? 0 : (gone[move] ?? 0) + 1
        if (gone[move]! >= 2) held[move] = false
        continue
      }
      if (seen[move]! < 2 || time - (last[move] ?? -GAP) < GAP) continue
      held[move] = true
      gone[move] = 0
      last[move] = time
      moves.push(move)
    }
    if (!MOVES.some(move => still[move])) {
      for (const key of ['top', 'bottom', 'left', 'right', 'center', 'spread'] as const) stand[key] += (body[key] - stand[key]) * FOLLOW
    }
    return { phase: 'ready', moves, mask, body }
  }
  return { update }
}
