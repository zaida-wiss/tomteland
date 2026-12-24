import { randomInt } from 'node:crypto'
import { DRAWING_WORDS, drawingClip } from './drawingWords.js'

// Rita-gissa: regler som ren logik. Tiden kommer alltid utifrån (context.now), aldrig från en egen klocka.

/** Slumpar ett ord som inte redan använts i spelet. Ingen kvar ger undefined. */
export function pickWord(used: string[], draw: (limit: number) => number = randomInt): string | undefined {
  const deck = DRAWING_WORDS.filter(word => !used.includes(word))
  return deck.length ? deck[draw(deck.length)] : undefined
}

/** Läsning av ordet efter ”Jag är redo”, och sedan klockan för teckningen. */
export const READING_TIME = 10000
export const DRAWING_TIME = 120000
// Så snabbt efter ett ordbyte är ett tryck en studs från förra ordet: mobilen har redan ritat om knappen.
const DOUBLE_TAP = 1000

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
  /** Numret på ordet i turen, från 1. Följer med Rätt och Hoppa över, så att ett dubbeltryck inte räknas två gånger (#504). */
  nr: number
  /** Ord som laget har klarat under turen, det senaste sist. */
  solved: string[]
  /** När ordet byttes senast. */
  changed?: number
  /** Rätt svar att visa på TV:n medan nästa teckning börjar. */
  answer?: string
  /** Ritaren har använt turens enda överhopp. */
  skipped?: boolean
  /** Punkter i teckningar som redan tömts. Gränsen gäller hela turen. */
  spent: number
  /** Ritaren är frånkopplad. Klockan står still tills hen är tillbaka (#733). */
  away?: true
  /** Strecket som ritas just nu, så att TV:n kan visa det (#732). Ersätts vid varje uppdatering och tas bort när strecket är klart. */
  live?: Stroke
}

/** Ny tur för ritaren, med ett ord som inte använts i spelet tidigare. Väntar på ”Jag är redo”. */
export function startTurn(drawer: string, used: string[], draw?: (limit: number) => number): Turn | undefined {
  const word = pickWord(used, draw)
  return word === undefined ? undefined : { drawer, word, stage: 'waiting', strokes: [], nr: 1, solved: [], spent: 0 }
}

/** Ritaren trycker på ”Jag är redo”. Bara ritaren kan göra det, och bara en gång. */
export function readyTurn(turn: Turn, player: string, now: number): Turn | undefined {
  if (turn.stage !== 'waiting' || player !== turn.drawer) return
  return { ...turn, stage: 'reading', deadline: now + READING_TIME }
}

/** Låter tiden gå: läsningen byter till klockan, och klockan tar slut. */
export function tickTurn(turn: Turn, now: number): Turn {
  if (turn.deadline === undefined || turn.frozen !== undefined || turn.deadline > now) return turn
  if (turn.stage === 'reading') return tickTurn({ ...turn, stage: 'drawing', deadline: turn.deadline + DRAWING_TIME }, now)
  if (turn.stage === 'drawing') return { ...turn, stage: 'finished', deadline: undefined }
  return turn
}

const pointCount = (strokes: Stroke[]) => strokes.reduce((sum, stroke) => sum + stroke.points.length, 0)

/** Tömmer teckningen och ger ett nytt ord. Är orden slut tar turen slut. */
function nextWord(turn: Turn, used: string[], now: number, draw?: (limit: number) => number): Turn {
  const word = pickWord(used, draw)
  const cleared = { ...turn, changed: now, nr: turn.nr + 1, strokes: [], live: undefined, spent: turn.spent + pointCount(turn.strokes) }
  return word === undefined ? { ...cleared, stage: 'finished', deadline: undefined } : { ...cleared, word }
}

// Rätt och Hoppa över gäller bara ritarens ord nummer `nr`, medan klockan går.
const onWord = (turn: Turn, player: string, nr: number, now: number) =>
  turn.stage === 'drawing' && player === turn.drawer && nr === turn.nr && turn.frozen === undefined && turn.deadline !== undefined && turn.deadline > now &&
  (turn.changed === undefined || now - turn.changed >= DOUBLE_TAP)

/** Laget har gissat rätt: ordet räknas, och ritaren får ett nytt. */
export function rightTurn(turn: Turn, player: string, nr: number, used: string[], now: number, draw?: (limit: number) => number): Turn | undefined {
  if (!onWord(turn, player, nr, now)) return
  return nextWord({ ...turn, solved: [...turn.solved, turn.word], answer: turn.word }, used, now, draw)
}

/** Ritaren hoppar över ordet, en gång per tur. Det räknas inte och visas inte. */
export function skipTurn(turn: Turn, player: string, nr: number, used: string[], now: number, draw?: (limit: number) => number): Turn | undefined {
  if (!onWord(turn, player, nr, now) || turn.skipped) return
  return nextWord({ ...turn, skipped: true }, used, now, draw)
}

/** Vad en spelare får se. Ordet visas bara för ritaren, efter ”Jag är redo”. */
export function drawingView(turn: Turn, player: string | undefined, now: number) {
  // När tiden är slut får alla veta vad det var.
  const word = turn.stage === 'finished' || player === turn.drawer && turn.stage !== 'waiting' ? turn.word : undefined
  return {
    stage: turn.stage,
    ...turn.deadline !== undefined && { remaining: turn.frozen ?? Math.max(0, turn.deadline - now) },
    strokes: turn.strokes,
    nr: turn.nr,
    solved: turn.solved.length,
    ...turn.answer !== undefined && { answer: turn.answer },
    ...player === turn.drawer && { drawer: true, spent: turn.spent, ...turn.skipped && { skipped: true } },
    ...word !== undefined && { word },
    ...turn.away && { away: true },
    ...turn.live && { live: turn.live },
    ...player === turn.drawer && turn.stage !== 'waiting' && { clip: drawingClip(turn.word) }
  }
}

const isUnit = (value: unknown): value is number => typeof value === 'number' && value >= 0 && value <= 1

/** Högst så många punkter per streck, och så många per tur sammanlagt (beslut 2026-12-23). */
export const MAX_POINTS_PER_STROKE = 500
export const MAX_POINTS_PER_TURN = 10000

// Samma fem färger som i mobilvyn. Tjockleken är i skärmpunkter.
const COLORS = ['rött', 'gult', 'blått', 'svart', 'vitt']
const MAX_WIDTH = 14

// Ett streck får inte ha fler punkter, eller fler i turen, än gränserna tillåter. Returnerar bara de fält som sparas.
function checkStroke(turn: Turn, stroke: Stroke): Stroke | undefined {
  if (!Array.isArray(stroke.points) || stroke.points.length === 0 || stroke.points.length > MAX_POINTS_PER_STROKE) return
  const drawn = turn.spent + pointCount(turn.strokes)
  if (drawn + stroke.points.length > MAX_POINTS_PER_TURN) return
  if (!stroke.points.every(point => Array.isArray(point) && point.length === 2 && point.every(isUnit))) return
  const { points, color, width } = stroke
  if (!COLORS.includes(color) || !(width >= 1 && width <= MAX_WIDTH)) return
  // Bara de tre fälten sparas och skickas vidare, inget annat en ändrad klient lagt till.
  return { points, color, width }
}

// Ritaren kan rita bara medan klockan går, och inte under paus.
const accepting = (turn: Turn, player: string, now: number) =>
  turn.stage === 'drawing' && player === turn.drawer && turn.frozen === undefined && turn.deadline !== undefined && turn.deadline > now

/** Ett streck från ritaren, medan klockan går. Punkterna är tal mellan 0 och 1, så det ser lika ut på mobil och TV. */
export function strokeTurn(turn: Turn, player: string, stroke: Stroke, now: number): Turn | undefined {
  if (!accepting(turn, player, now)) return
  const checked = checkStroke(turn, stroke)
  return checked && { ...turn, strokes: [...turn.strokes, checked], live: undefined }
}

/** Det pågående strecket visas på TV:n medan fingret rör sig (#732). Ersätter det förra pågående strecket. */
export function liveTurn(turn: Turn, player: string, stroke: Stroke, now: number): Turn | undefined {
  if (!accepting(turn, player, now)) return
  const checked = checkStroke(turn, stroke)
  return checked && { ...turn, live: checked }
}

// Ångra och börja om: bara ritaren, medan klockan går, och bara på sitt eget ord. Punkterna räknas kvar mot turens gräns (#507).
const drawingNow = (turn: Turn, player: string, nr: number, now: number) =>
  turn.stage === 'drawing' && player === turn.drawer && nr === turn.nr && turn.frozen === undefined && turn.deadline !== undefined && turn.deadline > now

/** Ritaren ångrar senaste strecket. */
export function undoTurn(turn: Turn, player: string, nr: number, now: number): Turn | undefined {
  const last = turn.strokes[turn.strokes.length - 1]
  if (!last || !drawingNow(turn, player, nr, now)) return
  return { ...turn, strokes: turn.strokes.slice(0, -1), live: undefined, spent: turn.spent + last.points.length }
}

/** Ritaren börjar om: teckningen töms, men punkterna räknas kvar. */
export function clearTurn(turn: Turn, player: string, nr: number, now: number): Turn | undefined {
  if (turn.strokes.length === 0 || !drawingNow(turn, player, nr, now)) return
  return { ...turn, strokes: [], live: undefined, spent: turn.spent + pointCount(turn.strokes) }
}

/** Paus: klockan står still tills spelet fortsätter. */
export function pauseTurn(turn: Turn, now: number): Turn {
  if (turn.deadline === undefined || turn.frozen !== undefined) return turn
  return { ...turn, frozen: Math.max(0, turn.deadline - now) }
}

/** Markerar att ritaren är frånkopplad eller tillbaka (#733). */
export function setAway(turn: Turn, away: boolean): Turn {
  if (!!turn.away === away) return turn
  return away ? { ...turn, away: true } : { ...turn, away: undefined }
}

/** Spelet fortsätter: klockan går från där den stod. */
export function resumeTurn(turn: Turn, now: number): Turn {
  if (turn.frozen === undefined) return turn
  return { ...turn, deadline: now + turn.frozen, frozen: undefined }
}

/** Lämnar ritaren spelet avslutas turen. Lämnar någon annan fortsätter den. */
export function leaveTurn(turn: Turn, player: string): Turn {
  if (player !== turn.drawer || turn.stage === 'finished') return turn
  return { ...turn, stage: 'finished', deadline: undefined, frozen: undefined }
}
