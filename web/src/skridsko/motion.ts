// Skridskoåkningen (#1016): tolkar kamerabilden i mobilen. Ingen AI-modell och ingen tjänst: bilden jämförs med en bild av
// det tomma rummet, och det som skiljer är den som åker. Bilden lämnar aldrig mobilen. Bara rörelserna skickas.
export type Move = 'push' | 'jump' | 'duck' | 'left' | 'right'
/** `empty`: väntar på en bild utan någon. `stand`: väntar på att någon står still. `ready`: rörelser känns igen. */
export type Phase = 'empty' | 'stand' | 'ready'
export type Body = { top: number, bottom: number, left: number, right: number, center: number, spread: number }
/** Varför kroppen inte godtas: för nära eller avskuren, vid sidan av mitten, eller för långt bort. */
export type Hint = 'back' | 'middle' | 'closer'
/** `full`: hela kroppen syns. `upper`: litet utrymme, bara överkroppen syns, även sittande. */
export type Mode = 'full' | 'upper'
type Torso = { top: number, neck: number, center: number, wide: number }
/** `dark`: rummet är för mörkt. `faint`: den som åker skiljer sig dåligt från golv och vägg. */
export type Light = 'dark' | 'faint'
/** Nivåerna som andelar av bildens höjd, uppifrån: golvet, hopplinjen för fötterna och ducklinjen för huvudet. */
export type Lines = { floor?: number, jump: number, duck: number }

/** Så länge man har på sig att gå ur bild. */
export const EMPTY_WAIT = 5000
const STILL = 1500
/** Så länge bara överkroppen ska ha synts innan det läget väljs. */
const SWITCH = 2500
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
/** Mörkare i genomsnitt än så, 0–255, är för mörkt. */
const DARK = 60
/** Skiljer sig den som åker mindre än så från rummet syns fötterna dåligt. */
const FAINT = 45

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
  const mask = raw.map((on, i) => on && Number(i % width > 0 && raw[i - 1]) + Number(i % width < width - 1 && raw[i + 1]!) + Number(raw[i - width] ?? 0) + Number(raw[i + width] ?? 0) >= 2 ? 1 : 0)
  return Object.assign(mask, { far })
}

function lightOf(brightness: number, mask?: Uint8Array & { far: Float32Array }): Light | undefined {
  if (brightness < DARK) return 'dark'
  const far = mask ? [...mask.far].filter((_, i) => mask[i]).sort((a, b) => a - b) : []
  if (far.length && far[Math.floor(far.length / 2)]! < FAINT) return 'faint'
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
  // Även en som står långt bort ska få veta att den ska gå närmare.
  if (area < width * height * .01 || bottom - top < height * .25) return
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

/** Överkroppen: huvudets topp, var axlarna börjar, axlarnas mitt och bredaste måttet. Utan axlar blir det inget. */
function torso(mask: Uint8Array, width: number, body: Body, shoulders = body.right - body.left + 1): Torso | undefined {
  const rows: { y: number, from: number, to: number }[] = []
  for (let y = body.top; y <= body.bottom; y++) {
    const row = mask.subarray(y * width, (y + 1) * width)
    const from = row.indexOf(1), to = row.lastIndexOf(1)
    // Axlarna börjar på den första raden som är nästan lika bred som de.
    if (from >= 0 && (rows.length || to - from + 1 >= shoulders * .7)) rows.push({ y, from, to })
    if (rows.length > shoulders * .25) break
  }
  if (!rows.length) return
  const center = rows.reduce((sum, row) => sum + (row.from + row.to) / 2, 0) / rows.length + .5
  return { top: body.top, neck: rows[0]!.y, center, wide: body.right - body.left + 1 }
}

// Bilden skär av kroppen nedtill, men huvudet syns ovanför axlarna och det finns luft omkring.
function upperBody(body: Body, parts: Torso, width: number, height: number) {
  const tall = body.bottom - body.top + 1
  return body.bottom >= height - margin(height) && body.top >= margin(height) && parts.wide <= width * .7
    && tall >= height * .35 && parts.neck - parts.top >= Math.max(3, tall * .2)
}

// En nickning eller vridning flyttar bara huvudet. Därför måste axlarna följa med.
function upperPosture(now: Torso, stand: Torso, width: number, part = 1): Record<Move, boolean> {
  const jump = now.top < stand.top - stand.wide * .1 * part && now.neck < stand.neck - stand.wide * .1 * part
  const duck = now.top > stand.top + stand.wide * .15 * part && now.neck > stand.neck + stand.wide * .12 * part
  const upright = !jump && !duck
  return {
    jump, duck,
    left: upright && now.center > stand.center + stand.wide * .2 * part,
    right: upright && now.center < stand.center - stand.wide * .2 * part,
    push: upright && now.wide >= Math.min(stand.wide * (1 + .3 * part), width - 2) && now.wide > stand.wide + 4 * part
  }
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
  let stand: { mode: 'full', body: Body } | { mode: 'upper', body: Torso } | undefined
  let candidate: { mode: Mode, values: number[], since: number } | undefined
  // En rörelse räknas en gång: efter två bilder i rad, och inte igen förrän den har varit släppt i två bilder.
  let seen: Partial<Record<Move, number>> = {}
  let gone: Partial<Record<Move, number>> = {}
  let held: Partial<Record<Move, boolean>> = {}
  const last: Partial<Record<Move, number>> = {}

  function lines(): Lines | undefined {
    if (!stand) return
    if (stand.mode === 'upper') {
      const { top, wide } = stand.body
      return { jump: (top - wide * .1) / height, duck: (top + wide * .15) / height }
    }
    const { top, bottom } = stand.body, tall = bottom - top
    return { floor: (bottom + 1) / height, jump: (bottom + 1 - Math.max(1.5, tall * .045)) / height, duck: (top + tall * .12) / height }
  }

  // Utgångsläget tas, eller byter läge, när någon har stått stilla så att det syns.
  function settle(mode: Mode, body: Body, parts: Torso | undefined, time: number) {
    const values = mode === 'full' ? [body.top, body.bottom, body.center] : [parts!.top, parts!.neck, parts!.center]
    if (candidate?.mode !== mode || values.some((v, i) => Math.abs(v - candidate!.values[i]!) > 2)) candidate = { mode, values, since: time }
    else if (time - candidate.since >= (mode === 'full' ? STILL : SWITCH)) {
      stand = mode === 'full' ? { mode, body: { ...body } } : { mode, body: parts! }
      seen = {}
      gone = {}
      held = {}
    }
  }

  function count(now: Record<Move, boolean>, still: Record<Move, boolean>, time: number) {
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
    return moves
  }

  // Utgångsläget följer sakta med den som inte gör någon rörelse.
  function follow<T extends Record<string, number>>(from: T, to: T) {
    for (const key in from) (from as Record<string, number>)[key]! += (to[key]! - from[key]!) * FOLLOW
  }

  function read(frame: Uint8Array, time: number): { phase: Phase, moves: Move[], mask?: Uint8Array, body?: Body, hint?: Hint, mode?: Mode } {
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
    // Syns ingen kropp står allt kvar, så att ett flimmer inte släpper en rörelse.
    if (!body) {
      candidate = undefined
      return { phase: stand ? 'ready' : 'stand', moves: [], mask, mode: stand?.mode }
    }
    const wrong = fault(body, width, height)
    const parts = wrong ? torso(mask, width, body) : undefined
    const upper = !!parts && upperBody(body, parts, width, height)
    const centred = upper && Math.abs(parts.center - width / 2) <= width * .2
    // Hela kroppen går före överkroppen.
    const fits: Mode | undefined = !wrong ? 'full' : centred ? 'upper' : undefined
    const hint: Hint | undefined = fits ? undefined : upper ? 'middle' : wrong
    const had = stand?.mode
    if (fits && fits !== had) settle(fits, body, parts, time)
    else candidate = undefined
    if (!stand) return { phase: 'stand', moves: [], mask, body, hint, mode: fits }
    if (stand.mode !== had) return { phase: 'ready', moves: [], mask, body, mode: stand.mode }

    const waiting = { phase: 'stand' as const, moves: [], mask, body, hint, mode: fits }
    const ready = { phase: 'ready' as const, mask, body, mode: stand.mode }
    if (stand.mode === 'full') {
      if (cut(body, width, height)) return { ...waiting, hint: fits ? undefined : 'back' }
      const still = posture(body, stand.body, width, .5)
      const moves = count(posture(body, stand.body, width), still, time)
      if (!MOVES.some(move => still[move])) {
        const { top, bottom, left, right, center, spread } = body
        follow(stand.body, { top, bottom, left, right, center, spread })
      }
      return { ...ready, moves }
    }
    // Den som har backat ska räknas med hela kroppen, och den som fyller bilden ska backa.
    if (body.bottom < height - margin(height)) return waiting
    if (body.top < margin(height) && body.right - body.left + 1 >= width * .9) return { ...waiting, hint: 'back' }
    const now = torso(mask, width, body, stand.body.wide)
    if (!now) return { ...ready, moves: [] }
    const still = upperPosture(now, stand.body, width, .5)
    const moves = count(upperPosture(now, stand.body, width), still, time)
    if (!MOVES.some(move => still[move])) follow(stand.body, now)
    return { ...ready, moves }
  }
  /** En bild in: vad som känns igen, nivåerna och hur ljust det är. */
  function update(frame: Uint8Array, time: number) {
    const found = read(frame, time)
    const brightness = Math.round(frame.reduce((sum, v) => sum + v, 0) / frame.length)
    return { ...found, lines: lines(), brightness, light: lightOf(brightness, found.mask as Parameters<typeof lightOf>[1]) }
  }
  return { update }
}
