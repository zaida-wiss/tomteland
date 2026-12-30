import { useRef, useState, type PointerEvent } from 'react'
import type { GameView } from '@tomteland/shared'
import { useCountdown } from './GissaTiden'
import { teamName } from './teamName'
import './drawing.css'
import { ReadyCall } from './ReadyCall'
import { ReadAloud } from './ReadAloud'
import { CardPicture, CharadeCards } from './CharadeCards'
import { Resultattabell, type Resultatprofiler as Profiles } from './Resultattabell'
import './charades.css'

// Rita-gissa (#503). Teckningen ritas i en kvadrat med punkter mellan 0 och 1, så den ser lika ut på mobil och TV.
export type Drawing = NonNullable<GameView['drawing']>
type Stroke = Drawing['strokes'][number]
type Point = [number, number]

// Samma gränser som servern (drawing.ts): högst 500 punkter per streck och 10 000 per tur.
const MAX_POINTS_PER_STROKE = 500
const MAX_POINTS_PER_TURN = 10000

// Färgerna har namn, så att skärmläsare och den som inte ser färgerna kan välja.
export const COLORS = [
  { name: 'svart', css: '#161616', check: '#ffffff' },
  { name: 'rött', css: '#d62828', check: '#ffffff' },
  { name: 'orange', css: '#f77f00', check: '#161616' },
  { name: 'gult', css: '#f2c200', check: '#161616' },
  { name: 'ljusgrönt', css: '#7ac943', check: '#161616' },
  { name: 'grönt', css: '#1b7f3a', check: '#ffffff' },
  { name: 'ljusblått', css: '#6ec6f5', check: '#161616' },
  { name: 'blått', css: '#1f5bd6', check: '#ffffff' },
  { name: 'lila', css: '#7b3fb5', check: '#ffffff' },
  { name: 'rosa', css: '#f48fb1', check: '#161616' },
  { name: 'brunt', css: '#6b3e1f', check: '#ffffff' },
  { name: 'ljusbrunt', css: '#b5793f', check: '#161616' },
  { name: 'beige', css: '#ebc6a0', check: '#161616' },
  { name: 'grått', css: '#808080', check: '#161616' },
  { name: 'vitt', css: '#ffffff', check: '#161616' }
]
// Tre tjocklekar, i pixlar på skärmen. Svart mellantjock penna är förvald.
export const WIDTHS = [{ name: 'tunn', px: 3 }, { name: 'mellan', px: 7 }, { name: 'tjock', px: 14 }]
const DEFAULT_COLOR = 0
const DEFAULT_WIDTH = 1
// Så ofta skickas det pågående strecket till TV:n (#732).
const LIVE_EVERY = 100

/** Hur många punkter nästa streck får ha: högst 500, och inte mer än vad som återstår av turen. */
export function strokeLimit(strokes: Stroke[], spent = 0) {
  const drawn = strokes.reduce((sum, stroke) => sum + stroke.points.length, spent)
  return Math.max(0, Math.min(MAX_POINTS_PER_STROKE, MAX_POINTS_PER_TURN - drawn))
}

const STATUS: Record<Drawing['stage'], string> = {
  waiting: 'Väntar på att ritaren ska börja',
  reading: 'Ritaren läser ordet',
  drawing: 'Ritar nu',
  finished: 'Klart'
}

function Board({ strokes, live, interactive, onPointerDown, onPointerMove, onPointerUp }: {
  strokes: Stroke[], live?: { points: Point[], color: string, width: number } | null, interactive?: boolean,
  onPointerDown?: (event: PointerEvent<SVGSVGElement>) => void, onPointerMove?: (event: PointerEvent<SVGSVGElement>) => void,
  onPointerUp?: (event: PointerEvent<SVGSVGElement>) => void
}) {
  const lines = live ? [...strokes, live] : strokes
  return (
    <svg className="drawing-board" data-interactive={interactive || undefined} viewBox="0 0 1 1" role="img" aria-label="Teckningen"
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
      <rect x="0" y="0" width="1" height="1" className="drawing-paper" />
      {lines.map((line, index) => (
        <polyline key={index} points={line.points.map(([x, y]) => `${x},${y}`).join(' ')} fill="none"
          stroke={COLORS.find(color => color.name === line.color)?.css ?? '#161616'} strokeWidth={line.width}
          strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  )
}

type Board = NonNullable<Drawing['boards']>[number]

// Servern skickar bara en vy vid händelser, så sekunderna räknas ner här (#737).
function Seconds({ remaining, paused }: { remaining: number, paused?: boolean }) {
  const seconds = useCountdown(remaining, paused)
  return <span aria-label={`${seconds} sekunder kvar`}> · {seconds} s</span>
}

// Efter turen: ordet med sin bild och de som gissade rätt.
function Answer({ turn, correct, won, names, profiles }: { turn: Drawing | Board, correct?: number[], won?: number[], names?: string[], profiles?: Profiles }) {
  return (
    <>
      <div className="drawing-svar">
        {turn.picture && turn.id && <CardPicture id={turn.id} folder="rita" />}
        <p className="drawing-answer">Ordet var: <strong>{turn.word}</strong></p>
      </div>
      {correct && (correct.length
        ? <Resultattabell rows={correct.map((seat, i) => ({ seat, points: won![i]! }))} names={names} profiles={profiles} />
        : <p className="drawing-score">Ingen gissade rätt.</p>)}
    </>
  )
}

// TV:n: en stor teckning i mitten, eller en per lag bredvid varandra när man är många. Ordet visas först när turen är slut.
export function DrawingTv({ drawing, names, profiles, paused, live, lives }: { drawing: Drawing, names?: string[], profiles?: Profiles, paused?: boolean, live?: Stroke, lives?: Record<number, Stroke> }) {
  const { match, boards } = drawing
  const nisse = (seat: number) => names?.[seat - 1] ?? 'Nisse ' + seat
  const over = !!match?.payouts
  const round = match && <p className="drawing-score">{over ? 'Rita-gissa är slut' : `Omgång ${match.turn} av ${match.turns}`}</p>
  const status = (turn: Drawing | Board) => <>{STATUS[turn.stage]}{turn.remaining !== undefined && turn.stage !== 'finished' && <Seconds remaining={turn.remaining} paused={paused || turn.away} />}</>
  const away = <p className="drawing-answer" role="status"><span aria-hidden="true">⏳</span> Väntar på att ritaren ansluter igen</p>
  // När alla lagen är klara samlas de som gissat rätt i en tabell, så att den ryms (#1101).
  const answered = boards?.every(board => board.stage === 'finished' && board.word)
  const guessed = boards?.flatMap(board => (board.correct ?? []).map((seat, i) => ({ seat, points: board.won[i]!, detail: teamName(board.team) }))) ?? []
  if (boards) return (
    <section className="drawing drawing-tv" data-teams={boards.length} aria-label="Rita-gissa">
      {round}
      {!over && <div className="drawing-boards">
        {boards.map(board => (
          <div key={board.team} className="drawing-lag">
            <p className="drawing-status" role="status"><strong>{teamName(board.team)}</strong> · {nisse(board.drawer)} ritar · {status(board)}</p>
            {board.away && away}
            <Board strokes={board.strokes} live={board.stage === 'drawing' ? lives?.[board.team] : undefined} />
            {board.stage === 'finished' && board.word && <Answer turn={board} correct={board.correct?.length ? undefined : board.correct} />}
            {board.stage === 'finished' && !answered && !!board.correct?.length && <p className="drawing-score">{board.correct.length} gissade rätt</p>}
          </div>
        ))}
      </div>}
      {!over && answered && !!guessed.length && <Resultattabell rows={guessed} names={names} profiles={profiles} />}
    </section>
  )
  if (match && drawing.stage === 'waiting') return (
    <section className="drawing drawing-tv" data-stage={drawing.stage} aria-label="Rita-gissa">
      <p className="drawing-answer" role="status">{nisse(match.drawer)} ritar. Alla andra gissar.</p>
      {round}
    </section>
  )
  return (
    <section className="drawing drawing-tv" data-stage={drawing.stage} aria-label="Rita-gissa">
      {round}
      {!over && <p className="drawing-status" role="status">{match && `${nisse(match.drawer)} ritar · `}{status(drawing)}</p>}
      {drawing.away && away}
      {!over && <Board strokes={drawing.strokes} live={drawing.stage === 'drawing' ? live ?? lives?.[0] : undefined} />}
      {drawing.stage === 'finished' && drawing.word && <Answer turn={drawing} correct={match?.correct} won={match?.won} names={names} profiles={profiles} />}
    </section>
  )
}

// Mobilen: ritaren trycker på Redo, ser bilden och ordet och ritar med fingret. Andra gissar genom att trycka på en bild.
export function DrawingMobile({ drawing, ready, send, guess, skip, paused, sendLive, undo, clear, child }: {
  /** Den egna spelaren spelar som barn (#1194). */
  child?: boolean,
  drawing: Drawing, ready: () => void, send: (stroke: Stroke) => void,
  guess: (card: string) => void, skip: (nr: number) => void, paused?: boolean,
  sendLive?: (stroke: Stroke) => void, undo?: (nr: number) => void, clear?: (nr: number) => void
}) {
  const [color, setColor] = useState(DEFAULT_COLOR)
  const [width, setWidth] = useState(DEFAULT_WIDTH)
  const current = useRef<Point[] | null>(null)
  // Bara fingret som började strecket får fortsätta och avsluta det.
  const finger = useRef<number | null>(null)
  // Ett streck hör till ordet det påbörjades på. Byts ordet under tiden hamnar det inte på den nya teckningen.
  const startedOn = useRef(drawing.nr)
  const [live, setLive] = useState<Point[] | null>(null)
  const sentLive = useRef(0)
  const { match, seat } = drawing
  if (match?.payouts) {
    const own = seat ? match.payouts[seat - 1] : 0
    return (
      <div className="drawing">
        {!!seat && <p role="status">{own ? `Du fick ${own} tomtepengar i Rita-gissa.` : 'Du fick inga tomtepengar den här gången.'}</p>}
        <p>Titta på TV:n.</p>
      </div>
    )
  }
  const team = match?.team !== undefined && <p className="drawing-team">Du är med i {teamName(match.team)}</p>
  if (!drawing.drawer) {
    // Med korten framme visas bara klockan och korten, så att de får plats.
    if (drawing.cards) return (
      <section className="drawing drawing-gissa" aria-label="Rita-gissa">
        <p className="drawing-status">{team && <>{teamName(match!.team!)} · </>}Vad ritas?{drawing.remaining !== undefined && <Seconds remaining={drawing.remaining} paused={paused || drawing.away} />}</p>
        <CharadeCards key={drawing.nr} cards={drawing.cards} lock={drawing.lock} guess={guess} folder="rita" label="Vad ritas?" child={child} />
      </section>
    )
    return <div className="drawing">{team}<p role="status">{drawing.solved && seat ? `Rätt! +${match?.won[match.correct.indexOf(seat)]} poäng.` : 'Titta på TV:n.'}</p></div>
  }
  const limit = strokeLimit(drawing.strokes, drawing.spent)
  const drawingNow = drawing.stage === 'drawing' && !paused

  function point(event: PointerEvent<SVGSVGElement>): Point {
    const box = event.currentTarget.getBoundingClientRect()
    const clamp = (value: number) => Math.min(1, Math.max(0, value))
    return [clamp((event.clientX - box.left) / box.width), clamp((event.clientY - box.top) / box.height)]
  }

  function finish() {
    const points = current.current
    current.current = null
    setLive(null)
    if (points && points.length && startedOn.current === drawing.nr) send({ points, color: COLORS[color].name, width: WIDTHS[width].px })
  }

  function down(event: PointerEvent<SVGSVGElement>) {
    if (!drawingNow || !event.isPrimary || limit === 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    finger.current = event.pointerId
    startedOn.current = drawing.nr
    current.current = [point(event)]
    setLive(current.current)
  }

  function move(event: PointerEvent<SVGSVGElement>) {
    if (!current.current || event.pointerId !== finger.current || startedOn.current !== drawing.nr) return
    if (current.current.length >= limit) return finish()
    current.current = [...current.current, point(event)]
    setLive(current.current)
    if (event.timeStamp - sentLive.current < LIVE_EVERY) return
    sentLive.current = event.timeStamp
    sendLive?.({ points: current.current, color: COLORS[color].name, width: WIDTHS[width].px })
  }

  const picture = drawing.picture && drawing.id && <CardPicture id={drawing.id} folder="rita" />
  return (
    <section className="drawing drawing-mobile" data-stage={drawing.stage} aria-label="Rita-gissa">
      {drawing.stage === 'waiting' && <>
        {team}
        <p role="status">Du ritar. Tryck när du är redo.</p>
        <ReadyCall onReady={ready} />
      </>}
      {drawing.stage === 'reading' && <p role="status">Läs ordet. Klockan startar snart.</p>}
      {drawing.stage === 'finished' && <p role="status">Turen är slut. Titta på TV:n.</p>}
      {drawing.word && <div className="drawing-head" data-stage={drawing.stage}>
        {/* Under läsningen står den stora bilden under ordet. Sedan är den en miniatyr bredvid det, ovanför ritytan. */}
        {drawing.stage !== 'reading' && picture}
        <p className="drawing-word" data-testid="drawing-word">{drawing.word}</p>
        {/* Nyckeln stoppar ljudet när ordet byts, och knappen försvinner när turen är slut. */}
        {drawing.clip && <ReadAloud key={drawing.clip} clip={drawing.clip} />}
        {drawing.stage === 'reading' && picture}
      </div>}
      {drawing.stage !== 'reading' && <Board strokes={drawing.strokes} live={live && startedOn.current === drawing.nr ? { points: live, color: COLORS[color].name, width: WIDTHS[width].px } : null}
        interactive={drawingNow} onPointerDown={down} onPointerMove={move} onPointerUp={event => { if (current.current && event.pointerId === finger.current) finish() }} />}
      {drawingNow && <div className="drawing-tools">
        <div className="drawing-pen" role="group" aria-label="Penna">
          {/* Alla färger får plats i en rad som skrollas i sidled, så att ritytan inte krymper. */}
          <div className="drawing-colors">
            {COLORS.map((item, index) => (
              <button key={item.name} className="drawing-color" aria-label={item.name} aria-pressed={index === color}
                style={{ background: item.css, color: item.check }} onClick={() => setColor(index)}>{index === color ? '✓' : ''}</button>
            ))}
          </div>
          {WIDTHS.map((item, index) => (
            <button key={item.name} className="drawing-width" aria-label={`Tjocklek ${item.name}`} aria-pressed={index === width}
              onClick={() => setWidth(index)}><span style={{ height: item.px }} /></button>
          ))}
        </div>
        <button className="drawing-skip" aria-label="Ångra" title="Ångra" onClick={() => undo?.(drawing.nr)}>↩︎</button>
        <button className="drawing-skip" aria-label="Börja om" title="Börja om" onClick={() => clear?.(drawing.nr)}>✕</button>
        {!drawing.skipped && <button className="drawing-skip" aria-label="Byt ord" title="Byt ord" onClick={() => skip(drawing.nr)}>⏭</button>}
      </div>}
    </section>
  )
}
