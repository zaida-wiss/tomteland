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

// Armar och ben (#1143) mäts mot en bild som sakta närmar sig det vanligaste i varje punkt. Det som hålls ute en kort stund
// skiljer sig från den, utan att rummet behöver visas tomt först.
/** Så mycket bilden i bakgrunden flyttar sig per bildruta, 0–255. */
const DRIFT = 2
const LIMB = 40
// Mörk vägg bakom ena sidan (ägaren: ”höger sida svarar inte lika bra”): där skiljer sig armen lite från bakgrunden. Gränsen
// följer därför ljuset i varje punkt, ner till strax över kamerabruset.
const FAINTEST = 14
const CONTRAST = .25
const limit = (behind: number, most: number) => Math.min(most, Math.max(FAINTEST, behind * CONTRAST))
/** Så mörk ska ena sidans bakgrund vara, och så mycket mörkare än andra sidan, för att det ska sägas. */
const DIM = 80
const UNEVEN = 50
/** Så långt från den uppmätta kroppsmitten, som del av bredden, som sidostreckens mitt får flytta sig. */
const DRIFTED = .08
/** Så mycket av armarnas längd på ena sidan som minst ska synas på andra, sett från bildens mitt. */
const EVEN = .45
/** Så långt från mitten, som del av bredden, som armen och benet ska nå. */
const ARM = .22
const LEG = .19
/** Armen söks ovanför, benet under de här delarna av höjden. */
const ARMS_ABOVE = .6
const LEGS_BELOW = .65
/** Midjan börjar här. */
const WAIST = .5
/** Sidostrecken sätts vid armbågen: drygt halvvägs från kroppens mitt till handen. */
const ELBOW = .55
/** Så stor del av bredden armen ska nå ut för att räknas som utsträckt. */
const OUTSTRETCHED = .15

// Hopp och duck (#1159): hur mycket överkroppen har flyttat sig uppåt eller nedåt mot bilden när man sist stod stilla.
/** Så länge stilla innan bilden blir det nya utgångsläget, och så länge innan också en huk blir det. */
const SETTLE = 400
const ADOPT = 2500
/** Så stor del av bilden måste ha ändrats. */
const BODY = .008
/** Så många punkter i sidled man får ha flyttat sig samtidigt. */
const SIDEWAYS = 10
/** Så mycket av skillnaden höjdrörelsen ska förklara, och så mycket bättre än bara i sidled. */
const EXPLAINED = .7
const BETTER = .8
/** Så nära i skillnad per punkt, 0–255, att två förflyttningar förklarar bilden lika bra. */
const ALIKE = 6
/** Hur mycket större eller mindre man kan ha blivit, och så mycket bättre det ska förklara än en förflyttning i höjdled. */
const ZOOMS = [.6, .75, .85, .92, 1.08, 1.18, 1.35, 1.6, 2]
const ZOOMED = .7
/** Så länge bakåt som jämförs, och så länge utan stillhet innan det görs. */
const BACK = 500
const UNRESTED = 1000
/** Så länge efter ett hopp som en duck inte räknas, och tvärtom. */
const REBOUND = 1000
/** Så länge efter att ett ben synts som benen räknas. Därefter räcker armen (fötterna kan vara utanför bild). */
const LEGS_SEEN = 2500
/** Fötterna söks bara så här långt ned: rörelser högre upp är armar eller överkropp. */
const FEET = .75
/** Så länge arm och ben får komma efter varandra. */
const TOGETHER = 500
/** Så länge en ensam lem, eller två på samma sida, väntar på att det ska bli diagonalt. */
const PARTNER = 250
/** `cross`: ena handen och andra benet. `same`: arm och ben åt samma sida. `single`: en hand eller fot. */
export type Kind = 'cross' | 'same' | 'single'
type Limb = 'left' | 'right'

export function createFollower(width: number, height: number) {
  const past: Uint8Array[] = []
  let center: number | undefined
  let started: number | undefined
  let moving = false
  // Åt vilket håll man är på väg, hur långt ut man har varit, när man senast rörde sig dit och var man vände sist.
  let heading = 0, far = 0, moved = 0, middle = 0
  const turns: { high?: number, low?: number } = {}
  let rest: Float32Array | undefined
  // Kroppens mitt i bilden, uppmätt med armarna ute.
  let body: number | undefined
  const armAt: Partial<Record<Limb, number>> = {}, legAt: Partial<Record<Limb, number>> = {}
  let last: Limb | undefined
  // Om det senaste skäret redan är diagonalt.
  let whole = false
  let alone: { side?: Limb, kind?: Kind, since: number } = { since: 0 }
  // Golvet i bilden: den lägsta rad där någon har rört sig, alltså fötterna. Syns de inte når rörelsen nederkanten.
  let floor: number | undefined
  let armReach = ARM, legReach = LEG, elbowHalf = width * .3, shoulders = .4
  let span: number | undefined, spanAt: number | undefined
  let still: number | undefined, standing: Uint8Array | undefined, offset = 0
  let above = false, below = false
  const recent: { frame: Uint8Array, time: number }[] = []
  let stood = -Infinity, jumped = -Infinity, ducked = -Infinity

  /** Armarnas utsträckta halva bredd, och kroppens mitt, i punkter. Då sätts varje sidas streck för just den här spelaren. */
  function calibrate(half: number, at?: number) {
    body = at ?? body
    elbowHalf = half
    armReach = Math.min(.4, Math.max(.12, half * ELBOW / width))
    // Benen når inte lika långt ut som armbågarna.
    legReach = Math.min(LEG, armReach * .8)
  }

  /**
   * Hur många punktrader det som syns har flyttat sig nedåt sedan `then`. 0 när det inte är en höjdrörelse. Åt sidan får
   * det ha flyttat sig samtidigt, och det jämförs åt båda håll, eftersom det som var utanför bild inte går att slå upp.
   */
  function vertical(frame: Uint8Array, then: Uint8Array) {
    const channels = frame.length / (width * height)
    const changed: number[] = []
    for (let i = 0; i < width * height; i++) {
      const now = frame[i * channels]!, was = then[i * channels]!
      if (Math.abs(now - was) > limit(Math.max(now, was), CHANGED)) changed.push(i)
    }
    if (changed.length < width * height * BODY) return 0
    // Utanför bilden antas det se ut som i kanten.
    const at = (image: Uint8Array, x: number, y: number) =>
      image[(Math.min(height - 1, Math.max(0, y)) * width + Math.min(width - 1, Math.max(0, x))) * channels]!
    // Den sämre riktningen gäller, så att vägg som flyttas till vägg inte förklarar något.
    const cost = (down: number, side: number) => {
      let ahead = 0, back = 0
      for (const i of changed) {
        const x = i % width, y = (i - x) / width
        ahead += Math.abs(frame[i * channels]! - at(then, x - side, y - down))
        back += Math.abs(then[i * channels]! - at(frame, x + side, y + down))
      }
      return Math.max(ahead, back) / changed.length
    }
    const none = cost(0, 0), reach = Math.floor(height / 2)
    // Bästa förklaringen utan höjdrörelse, alltså bara i sidled, och bästa med.
    let flat = none, least = Infinity
    const costs: [number, number][] = []
    for (let down = -reach; down <= reach; down++) {
      let next = Infinity
      for (let side = -SIDEWAYS; side <= SIDEWAYS; side += 2) next = Math.min(next, cost(down, side))
      if (!down) flat = next
      else { costs.push([down, next]); least = Math.min(least, next) }
    }
    // Lika bra förklaringar: den minsta förflyttningen gäller, så att en nick inte blir stor.
    const best = costs.filter(([, c]) => c <= least + ALIKE).reduce((a, [down]) => Math.abs(down) < Math.abs(a) ? down : a, height)
    if (!(least < none * EXPLAINED && least < flat * BETTER) || Math.abs(best) < 2) return 0
    // Den som går närmare eller längre bort blir större eller mindre, också åt sidorna. Det är varken hopp eller duck.
    for (const scale of ZOOMS) for (const cy of [.5, .75, 1]) for (const cx of [.25, .5, .75]) {
      let ahead = 0, back = 0
      for (const i of changed) {
        const x = i % width + .5, y = (i - i % width) / width + .5, ox = width * cx, oy = height * cy
        ahead += Math.abs(frame[i * channels]! - at(then, Math.floor(ox + (x - ox) / scale), Math.floor(oy + (y - oy) / scale)))
        back += Math.abs(then[i * channels]! - at(frame, Math.floor(ox + (x - ox) * scale), Math.floor(oy + (y - oy) * scale)))
      }
      if (Math.max(ahead, back) / changed.length < least * ZOOMED) return 0
    }
    return best
  }

  function rise(frame: Uint8Array, time: number, moving: boolean) {
    if (moving) still = undefined
    else still ??= time
    const rested = still !== undefined && time - still >= SETTLE
    // Ett litet hopp räcker, också för ett barn (ägaren 2026-12-28). En nick är mindre än en duck.
    const jumpAt = 2, duckAt = Math.min(5, Math.max(3.5, elbowHalf * .15))
    const rows = standing ? vertical(frame, standing) : 0
    offset = rows
    let up = rows <= -jumpAt, down = rows >= duckAt
    // Den som skär står aldrig stilla. Då jämförs med strax innan, och det krävs lite mer.
    while (recent.length && time - recent[0]!.time > BACK) recent.shift()
    if (!up && !down && recent.length && time - stood >= UNRESTED) {
      const lately = vertical(frame, recent[0]!.frame)
      up = lately <= -duckAt
      down = lately >= duckAt
      if (up || down) offset = lately
    }
    recent.push({ frame: frame.slice(), time })
    // Landningen efter ett hopp är ingen duck, och att resa sig är inget hopp.
    const jump = up && !above && time - ducked >= REBOUND, duck = down && !below && time - jumped >= REBOUND
    if (jump) jumped = time
    if (duck) ducked = time
    above = up
    below = down
    if (rested) stood = time
    if (rested && (!standing || !rows || time - still! >= ADOPT)) standing = frame.slice()
    return { jump, duck, offset: offset / height, jumpAt: jumpAt / height, duckAt: duckAt / height }
  }

  /** Vilken sida armen och benet är ute åt just nu. Båda sidorna på en gång är ingendera. */
  function limbs(frame: Uint8Array) {
    rest ??= Float32Array.from(frame)
    const points = width * height, channels = frame.length / points
    const learned = turns.high !== undefined && turns.low !== undefined ? middle : undefined
    // En svagt synlig sida drar den inlärda mitten åt den andra, så den får inte lämna den uppmätta kroppen.
    const from = body === undefined ? learned ?? width / 2 : Math.min(body + width * DRIFTED, Math.max(body - width * DRIFTED, learned ?? body))
    let low = 0, high = 0, rows = 0, far = 0
    const out = new Uint8Array(points)
    for (let i = 0; i < frame.length; i++) {
      const diff = frame[i]! - rest[i]!
      const least = limit(rest[i]!, LIMB), much = Math.abs(diff)
      if (much > least) out[Math.floor(i / channels)] = 1
      // Det som syns svagt tas upp långsammare i bakgrunden, annars hinner det försvinna innan rörelsen räknas.
      rest[i]! += Math.sign(diff) * Math.min(much > LIMB ? DRIFT : DRIFT * (least / LIMB) ** 2, much)
    }
    const arm = { left: 0, right: 0 }, leg = { left: 0, right: 0 }, waist = { left: 0, right: 0 }
    for (let i = 0; i < points; i++) {
      if (!out[i] || (out[i - 1] ?? 0) + (out[i + 1] ?? 0) + (out[i - width] ?? 0) + (out[i + width] ?? 0) < 2) continue
      const dx = i % width + .5 - from, y = Math.floor(i / width) / height
      // Bilden är inte spegelvänd: spelarens vänster är bildens höger.
      const side = dx > 0 ? 'left' : 'right'
      if (y < ARMS_ABOVE && Math.abs(dx) > width * OUTSTRETCHED) {
        low = Math.min(low, dx)
        high = Math.max(high, dx)
        rows += y
        far++
      }
      if (y < ARMS_ABOVE && Math.abs(dx) > width * armReach) arm[side]++
      if (y >= LEGS_BELOW && Math.abs(dx) > width * legReach) leg[side]++
      if (y >= WAIST && y < LEGS_BELOW && Math.abs(dx) > width * legReach) waist[side]++
    }
    const one = ({ left, right }: Record<Limb, number>, least: number): Limb | undefined =>
      left >= least && left >= right * 2 ? 'left' : right >= least && right >= left * 2 ? 'right' : undefined
    // Ett ben når längre ut än midjan ovanför. Gör det inte det är det kroppen själv, nära kameran.
    for (const side of ['left', 'right'] as const) if (waist[side] >= 4) leg[side] = 0
    // Båda armarna ungefär lika långt ut: då går det att mäta dem.
    const out2 = -low >= width * OUTSTRETCHED && high >= width * OUTSTRETCHED && Math.min(-low, high) > Math.max(-low, high) * EVEN
    span = out2 ? (high - low) / 2 : undefined
    spanAt = out2 ? from + (high + low) / 2 : undefined
    if (out2) shoulders = rows / far
    return { arm: one(arm, 6), leg: one(leg, 4), from: from / width }
  }

  /** Vilken av spelarens sidor som har en mycket mörkare bakgrund än den andra. */
  function dim() {
    const sum = [0, 0], count = [0, 0], channels = rest!.length / (width * height)
    for (let i = 0; i < rest!.length; i++) {
      const x = Math.floor(i / channels) % width
      if (x >= width / 4 && x < width * .75) continue
      const half = x < width / 2 ? 0 : 1
      sum[half]! += rest![i]!
      count[half]!++
    }
    const [low, high] = [sum[0]! / count[0]!, sum[1]! / count[1]!]
    // Bilden är inte spegelvänd: bildens vänstra halva är spelarens högra sida.
    return low < DIM && high - low > UNEVEN ? 'right' as const : high < DIM && low - high > UNEVEN ? 'left' as const : undefined
  }

  // En punkt har ett värde (gråskala) eller tre (färg).
  function movement(frame: Uint8Array, before: Uint8Array) {
    const points = width * height, channels = frame.length / points
    // Ljuset i hela rummet kan ändras. Medianskillnaden räknas bort.
    const counts = new Uint32Array(511)
    for (let i = 0; i < frame.length; i++) counts[frame[i]! - before[i]! + 255]!++
    let offset = 0
    for (let seen = 0; offset < 510 && (seen += counts[offset]!) * 2 < frame.length; offset++);
    const changed = new Uint8Array(points)
    for (let i = 0; i < frame.length; i++) if (Math.abs(frame[i]! - before[i]! - offset + 255) > limit(Math.max(frame[i]!, before[i]!), CHANGED)) changed[Math.floor(i / channels)] = 1
    let sum = 0, count = 0, lowest = 0
    for (let i = 0; i < points; i++) {
      // En punkt utan minst två grannar är brus.
      if (!changed[i] || (changed[i - 1] ?? 0) + (changed[i + 1] ?? 0) + (changed[i - width] ?? 0) + (changed[i + width] ?? 0) < 2) continue
      sum += i % width
      lowest = Math.floor(i / width) + 1
      count++
    }
    if (count < points * LEAST || count > points * MOST) return
    floor = Math.max(floor ?? 0, lowest / height)
    return sum / count + .5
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
  type Found = { side: Side, seen: boolean, trouble?: Trouble, arm?: Limb, leg?: Limb, legs: boolean, stroke?: Limb, kind?: Kind,
    /** Det senaste skäret blev diagonalt i efterhand, när den andra lemmen syntes (#1396). */
    completed?: Limb, same?: Limb,
    span?: number, spanAt?: number, dim?: Limb, jump: boolean, duck: boolean, centred: boolean,
    /** Var strecken går, som andelar av bilden: sidostrecken från `from`, och axlarna med hopp- och ducknivå. */
    lines: { floor: number, armTo: number, legFrom: number, from: number, arm: number, leg: number, shoulders: number, offset: number, jumpAt: number, duckAt: number } }
  function weight(frame: Uint8Array, time: number): Pick<Found, 'side' | 'seen' | 'trouble'> {
    started ??= time
    const before = past.length >= AGO ? past.shift() : past[0]
    past.push(frame.slice())
    const found = before && movement(frame, before)
    moving = found !== undefined
    if (found !== undefined) {
      if (center === undefined) center = middle = far = found
      else center = (center + found) / 2
      turned(center, time)
    }
    if (center === undefined) return { side: 'mid', seen: false, ...time - started > QUIET && { trouble: 'unseen' as const } }
    const way = heading && time - moved < STILL ? heading : Math.abs(center - middle) < width * OUT ? 0 : Math.sign(center - middle)
    return { side: way > 0 ? 'left' : way < 0 ? 'right' : 'mid', seen: true }
  }
  /** En bild in: var tyngden är, vilken arm och vilket ben som är ute, och om det blev ett skär. */
  function update(frame: Uint8Array, time: number): Found {
    const found = weight(frame, time)
    const { arm, leg, from } = limbs(frame)
    const { jump, duck, offset, jumpAt, duckAt } = rise(frame, time, moving)
    if (arm) armAt[arm] = time
    if (leg) legAt[leg] = time
    const legs = Object.values(legAt).some(at => time - at < LEGS_SEEN)
    const recent = (at?: number) => at !== undefined && time - at < TOGETHER
    // Ett skär är diagonalt, ena handen och andra benet (#1159). Sidan namnges efter handen.
    const cross = (['left', 'right'] as const).find(side => {
      const other = side === 'left' ? 'right' : 'left'
      return (arm === side || leg === other) && recent(armAt[side]) && recent(legAt[other])
    })
    // Arm och ben åt samma sida. Syns inte benen räcker armen och tyngden.
    const same = arm && (legs ? arm === leg : found.side === arm) ? arm : undefined
    const side = legs && same ? same : arm && !leg ? arm : leg && !arm ? leg : undefined
    const kind: Kind = legs && same ? 'same' : 'single'
    if (side !== alone.side || kind !== alone.kind) alone = { side, kind, since: time }
    // En diagonal börjar ofta med bara ena lemmen, så den ensamma väntar ett ögonblick.
    const plain = alone.side && time - alone.since >= PARTNER ? alone.side : undefined
    const next = cross ?? plain
    const stroke = next !== last ? next : undefined
    if (stroke) last = stroke
    const completed = !stroke && cross && !whole ? cross : undefined
    if (stroke || completed) whole = !!cross
    const centred = found.seen && Math.abs((center ?? 0) - width / 2) < width * .15
    return { ...found, arm, leg, legs, stroke, ...stroke && { kind: cross ? 'cross' as const : kind }, ...completed && { completed }, same, span, spanAt, dim: dim(), jump, duck, centred, lines: { floor: floor !== undefined && floor >= FEET ? floor : 1, armTo: ARMS_ABOVE, legFrom: LEGS_BELOW, from, arm: armReach, leg: legReach, shoulders, offset, jumpAt, duckAt } }
  }
  return { update, calibrate }
}
