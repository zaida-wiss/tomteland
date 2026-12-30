import { randomInt } from 'node:crypto'
import { DRAWING_WORDS } from './drawingWords.js'
import { PICTURED } from './drawingPictures.js'
import { alike, lookalikes } from './drawingAlike.js'
import { EASY, category } from './drawingKinds.js'
import { timePoints } from './timePoints.js'

// Rita-gissa: regler som ren logik. Tiden kommer alltid utifrån (context.now), aldrig från en egen klocka.

/** Vardagsorden står först i listan, sedan julorden. */
const EVERYDAY = 216

/** Så många bilder behövs innan bara ord med bild slumpas. Färre räcker inte till en hand kort. */
const ENOUGH_PICTURES = 50

/** Orden som spelet slumpar bland. */
export function wordPool(pictured: readonly string[] = PICTURED): readonly string[] {
  return pictured.length >= ENOUGH_PICTURES ? DRAWING_WORDS.filter(word => pictured.includes(cardId(word))) : DRAWING_WORDS
}

/** Slumpar ett ord som inte redan använts i spelet. Ingen kvar ger undefined. */
export function pickWord(used: string[], draw: (limit: number) => number = randomInt, easy = false): string | undefined {
  const unused = POOL.filter(word => !used.includes(word))
  const light = easy ? unused.filter(word => EASY.includes(word)) : []
  const deck = light.length ? light : unused
  return deck.length ? deck[draw(deck.length)] : undefined
}

/** Läsning av ordet efter ”Jag är redo”, och sedan klockan för teckningen. */
export const READING_TIME = 10000
export const DRAWING_TIME = 120000
/** Ett utslag (#511) har sammanlagt högst så lång tid på klockan, delat lika mellan dem som är med. */
export const PLAYOFF_TIME = 60000
// Fel kort låser så länge, som i julcharaderna. Så många kort får en vuxen och ett barn (ägaren 2026-12-30).
const LOCK_TIME = 10000
const ADULT_CARDS = 50
const CHILD_CARDS = 25

export type Stroke = { points: [number, number][], color: string, width: number }

export type Turn = {
  drawer: string
  word: string
  stage: 'waiting' | 'reading' | 'drawing' | 'finished'
  /** När läsningen eller klockan tar slut. */
  deadline?: number
  /** Tiden som återstår när pausen började. Klockan står still så länge. */
  frozen?: number
  strokes: Stroke[]
  /** Numret på ordet i turen, från 1. Följer med Byt ord, Ångra och Börja om, så att ett gammalt tryck inte räknas. */
  nr: number
  /** Lagets nummer från 0. Utan lag är det alltid 0. */
  team?: number
  /** Varje gissares egna bildkort, som id. */
  cards: Record<string, string[]>
  /** De som har tryckt på rätt bild, i ordning. */
  correct: string[]
  /** Poängen för var och en av de rätta, i samma ordning (#1218). */
  won?: number[]
  /** Fel tryck: klockans återstående tid när spelarens lås släpper. Står stilla under paus, som klockan. */
  locks?: Record<string, number>
  /** Ritaren är ett barn och får lätta ord. */
  easy?: true
  /** Spelarna som är barn. De får färre och lättare bilder. */
  child?: string[]
  /** Ritaren har använt turens enda ordbyte. */
  skipped?: boolean
  /** Punkter i teckningar som redan tömts. Gränsen gäller hela turen. */
  spent: number
  /** Kortare klocka än vanligt, i ett utslag. */
  time?: number
  /** Ritaren är frånkopplad, och klockan står still tills hen är tillbaka (#733). */
  away?: true
}

/** Ljudklippet för ett ord (#509): samma numrering som scripts/rita-gissa-ord.mjs, först vardagsorden och sedan julorden. */
export function wordClip(word: string) {
  const index = DRAWING_WORDS.indexOf(word)
  return index < EVERYDAY ? `rita-vardag-${index + 1}` : `rita-jul-${index - EVERYDAY + 1}`
}

/** Ordets id: samma nummer som ljudklippet och bilden. */
export const cardId = (word: string) => wordClip(word).slice('rita-'.length)
// Listorna ändras inte medan servern går.
const POOL = wordPool()
const wordOf = (id: string) => DRAWING_WORDS[(id.startsWith('jul-') ? EVERYDAY : 0) + Number(id.split('-')[1]) - 1]!

type Draw = (limit: number) => number

// Fyller handen så olika som möjligt: aldrig förväxlingsbara motiv, och nästa kort ur den kategori som har minst.
function fill(hand: string[], count: number, draw: Draw, prefer: readonly string[] = [], saved: readonly string[] = []): string[] {
  const full = [...hand]
  // Det som går att lägga till och antalet per kategori hålls uppdaterade, så att 50 kort delas snabbt.
  let open = POOL.filter(word => !full.some(held => held === word || alike(held, word)) && !saved.some(other => alike(other, word)))
  const held = new Map<string, number>()
  const tally = (word: string) => held.set(category(word), (held.get(category(word)) ?? 0) + 1)
  full.forEach(tally)
  while (full.length < count && open.length) {
    const preferred = open.filter(word => prefer.includes(word))
    let least = Infinity
    let choices: string[] = []
    for (const word of preferred.length ? preferred : open) {
      const times = held.get(category(word)) ?? 0
      if (times < least) { least = times; choices = [] }
      if (times === least) choices.push(word)
    }
    const next = choices[draw(choices.length)]!
    full.push(next)
    tally(next)
    open = open.filter(word => word !== next && !alike(next, word))
  }
  return full
}

function shuffle(hand: string[], draw: Draw): string[] {
  const left = [...hand]
  return hand.map(() => left.splice(draw(left.length), 1)[0]!)
}

// Alla vuxna gissare får samma 50 bilder och alla barn samma 25. Barnens är lätta motiv och finns bland de vuxnas.
function deal(word: string, guessers: string[], child: string[], draw: Draw): Record<string, string[]> {
  // De vuxna får också med det som liknar det rätta i form och färg (#1291). Barnens kort får inte stå i vägen för det.
  const twins = lookalikes(word).filter(other => POOL.includes(other))
  const small = guessers.some(player => child.includes(player)) ? fill([word], CHILD_CARDS, draw, EASY, twins) : [word]
  const young = shuffle(small, draw).map(cardId)
  const missing = twins.filter(other => !small.includes(other))
  const grown = shuffle(fill([...small, ...missing], ADULT_CARDS, draw), draw).map(cardId)
  return Object.fromEntries(guessers.map(player => [player, child.includes(player) ? young : grown]))
}

/** Ny tur för ritaren, med ett ord som inte använts i spelet tidigare. Väntar på ”Jag är redo”. */
export function startTurn(drawer: string, used: string[], draw: Draw = randomInt, guessers: string[] = [], child: string[] = []): Turn | undefined {
  const easy = child.includes(drawer)
  const word = pickWord(used, draw, easy)
  if (word === undefined) return
  const cards = deal(word, guessers, child, draw)
  return { drawer, word, stage: 'waiting', strokes: [], nr: 1, cards, correct: [], spent: 0, ...easy && { easy }, ...child.length && { child } }
}

/** Ritaren trycker på ”Jag är redo”. Bara ritaren kan göra det, och bara en gång. */
export function readyTurn(turn: Turn, player: string, now: number): Turn | undefined {
  if (turn.stage !== 'waiting' || player !== turn.drawer) return
  return { ...turn, stage: 'reading', deadline: now + READING_TIME }
}

/** Låter tiden gå: läsningen byter till klockan, och klockan tar slut. */
export function tickTurn(turn: Turn, now: number): Turn {
  if (turn.deadline === undefined || turn.frozen !== undefined || turn.deadline > now) return turn
  if (turn.stage === 'reading') return tickTurn({ ...turn, stage: 'drawing', deadline: turn.deadline + (turn.time ?? DRAWING_TIME) }, now)
  if (turn.stage === 'drawing') return { ...turn, stage: 'finished', deadline: undefined }
  return turn
}

const pointCount = (strokes: Stroke[]) => strokes.reduce((sum, stroke) => sum + stroke.points.length, 0)

const left = (turn: Turn, now: number) => turn.frozen ?? Math.max(0, (turn.deadline ?? now) - now)

/** Ritaren byter ord en gång per tur, innan någon har gissat rätt. Teckningen töms och korten delas om. */
export function skipTurn(turn: Turn, player: string, nr: number, used: string[], now: number, draw: Draw = randomInt): Turn | undefined {
  if (turn.stage !== 'drawing' || player !== turn.drawer || nr !== turn.nr || turn.skipped || turn.correct.length ||
      turn.frozen !== undefined || turn.deadline === undefined || turn.deadline <= now) return
  const word = pickWord(used, draw, turn.easy)
  if (word === undefined) return
  const cards = deal(word, Object.keys(turn.cards), turn.child ?? [], draw)
  return { ...turn, word, cards, locks: undefined, skipped: true, nr: turn.nr + 1, strokes: [], spent: turn.spent + pointCount(turn.strokes) }
}

/** Ett tryck på ett bildkort: rätt kort räknas, fel kort låser gissaren. Bara medan klockan går. */
export function guessDrawing(turn: Turn, player: string, id: string, now: number): Turn | undefined {
  if (turn.stage !== 'drawing' || turn.frozen !== undefined || turn.correct.includes(player) || !turn.cards[player]?.includes(id)) return
  const time = left(turn, now)
  const lock = turn.locks?.[player]
  if (time <= 0 || lock !== undefined && time > lock) return
  if (id !== cardId(turn.word)) return { ...turn, locks: { ...turn.locks, [player]: time - LOCK_TIME } }
  const limit = turn.time ?? DRAWING_TIME
  return { ...turn, correct: [...turn.correct, player], won: [...turn.won ?? [], timePoints(limit - time, limit)] }
}

// Ångra och Börja om (#507): de borttagna punkterna räknas inte mot turens gräns (beslut 2026-12-24).
const onDrawing = (turn: Turn, player: string, nr: number, now: number) =>
  turn.stage === 'drawing' && player === turn.drawer && nr === turn.nr && turn.strokes.length > 0 &&
  turn.frozen === undefined && turn.deadline !== undefined && turn.deadline > now

/** Tar bort det senaste strecket. */
export function undoTurn(turn: Turn, player: string, nr: number, now: number): Turn | undefined {
  return onDrawing(turn, player, nr, now) ? { ...turn, strokes: turn.strokes.slice(0, -1) } : undefined
}

/** Tömmer teckningen, för samma ord. */
export function clearTurn(turn: Turn, player: string, nr: number, now: number): Turn | undefined {
  return onDrawing(turn, player, nr, now) ? { ...turn, strokes: [] } : undefined
}

/** Vad en spelare får se. Ordet visas för ritaren efter ”Jag är redo”, och för alla när turen är slut. */
export function drawingView(turn: Turn, player: string | undefined, now: number) {
  const word = turn.stage === 'finished' || player === turn.drawer && turn.stage !== 'waiting' ? turn.word : undefined
  const solved = !!player && turn.correct.includes(player)
  const hand = turn.stage === 'drawing' && player && !solved ? turn.cards[player] : undefined
  const lock = hand && turn.locks?.[player!]
  const time = left(turn, now)
  return {
    stage: turn.stage,
    ...turn.deadline !== undefined && { remaining: time },
    strokes: turn.strokes,
    nr: turn.nr,
    ...turn.away && { away: true as const },
    ...player === turn.drawer && { drawer: true, spent: turn.spent, ...(turn.skipped || turn.correct.length) && { skipped: true } },
    ...word !== undefined && { word, id: cardId(word), ...PICTURED.includes(cardId(word)) && { picture: true } },
    // Klippets namn säger vilket ordet är, så bara ritaren får det, medan turen pågår.
    ...word !== undefined && turn.stage !== 'finished' && { clip: wordClip(word) },
    ...hand && { cards: hand.map(id => ({ id, text: wordOf(id), clip: `rita-${id}`, ...PICTURED.includes(id) && { picture: true } })) },
    ...lock !== undefined && time > lock && { lock: { id: lock, ms: time - lock } },
    ...solved && { solved }
  }
}

const isUnit = (value: unknown): value is number => typeof value === 'number' && value >= 0 && value <= 1

/** Högst så många punkter per streck, och så många per tur sammanlagt (beslut 2026-12-23). */
export const MAX_POINTS_PER_STROKE = 500
export const MAX_POINTS_PER_TURN = 10000

// Samma färger som i mobilvyn. Tjockleken är i skärmpunkter.
const COLORS = ['svart', 'rött', 'orange', 'gult', 'ljusgrönt', 'grönt', 'ljusblått', 'blått', 'lila', 'rosa', 'brunt', 'ljusbrunt', 'beige', 'grått', 'vitt']
const MAX_WIDTH = 14

/** Ett streck från ritaren, medan klockan går. Punkterna är tal mellan 0 och 1, så det ser lika ut på mobil och TV. */
export function strokeTurn(turn: Turn, player: string, stroke: Stroke, now: number): Turn | undefined {
  if (turn.stage !== 'drawing' || player !== turn.drawer || turn.frozen !== undefined || turn.deadline === undefined || turn.deadline <= now) return
  if (!Array.isArray(stroke.points) || stroke.points.length === 0 || stroke.points.length > MAX_POINTS_PER_STROKE) return
  const drawn = turn.spent + pointCount(turn.strokes)
  if (drawn + stroke.points.length > MAX_POINTS_PER_TURN) return
  if (!stroke.points.every(point => Array.isArray(point) && point.length === 2 && point.every(isUnit))) return
  const { points, color, width } = stroke
  if (!COLORS.includes(color) || !(width >= 1 && width <= MAX_WIDTH)) return
  // Bara de tre fälten sparas och skickas vidare, inget annat en ändrad klient lagt till.
  return { ...turn, strokes: [...turn.strokes, { points, color, width }] }
}

/** Paus: klockan står still tills spelet fortsätter. */
export function pauseTurn(turn: Turn, now: number): Turn {
  if (turn.deadline === undefined || turn.frozen !== undefined) return turn
  return { ...turn, frozen: Math.max(0, turn.deadline - now) }
}

/** Spelet fortsätter: klockan går från där den stod. */
export function resumeTurn(turn: Turn, now: number): Turn {
  if (turn.frozen === undefined) return turn
  return { ...turn, deadline: now + turn.frozen, frozen: undefined }
}

/** Lämnar ritaren spelet avslutas turen. Lämnar någon annan fortsätter den. */
export function leaveTurn(turn: Turn, player: string): Turn {
  if (player !== turn.drawer || turn.stage === 'finished') return turn
  return { ...turn, stage: 'finished', deadline: undefined, frozen: undefined, away: undefined }
}
