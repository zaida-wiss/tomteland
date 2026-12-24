import { useRef, useState, type PointerEvent } from 'react'
import type { GameView } from '@tomteland/shared'
import './drawing.css'
import { ReadAloud } from './ReadAloud'

// Rita-gissa (#503). Teckningen ritas i en kvadrat med punkter mellan 0 och 1, så den ser lika ut på mobil och TV.
export type Drawing = NonNullable<GameView['drawing']>
type Stroke = Drawing['strokes'][number]
type Point = [number, number]

// Samma gränser som servern (drawing.ts): högst 500 punkter per streck och 10 000 per tur.
const MAX_POINTS_PER_STROKE = 500
const MAX_POINTS_PER_TURN = 10000

// Färgerna har namn, så att skärmläsare och den som inte ser färgerna kan välja.
export const COLORS = [
  { name: 'rött', css: '#d62828', check: '#ffffff' },
  { name: 'gult', css: '#f2c200', check: '#161616' },
  { name: 'blått', css: '#1f5bd6', check: '#ffffff' },
  { name: 'svart', css: '#161616', check: '#ffffff' },
  { name: 'vitt', css: '#ffffff', check: '#161616' }
]
// Tre tjocklekar, i pixlar på skärmen. Svart mellantjock penna är förvald.
export const WIDTHS = [{ name: 'tunn', px: 3 }, { name: 'mellan', px: 7 }, { name: 'tjock', px: 14 }]
const DEFAULT_COLOR = 3
const DEFAULT_WIDTH = 1

/** Hur många punkter nästa streck får ha: högst 500, och inte mer än vad som återstår av turen. */
export function strokeLimit(strokes: Stroke[], spent = 0) {
  const drawn = strokes.reduce((sum, stroke) => sum + stroke.points.length, spent)
  return Math.max(0, Math.min(MAX_POINTS_PER_STROKE, MAX_POINTS_PER_TURN - drawn))
}

const STATUS: Record<Drawing['stage'], string> = {
  waiting: 'Väntar på att ritaren ska börja',
  reading: 'Ritaren läser ordet',
  drawing: 'Ritar nu',
  finished: 'Tiden är slut'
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

type Match = NonNullable<Drawing['match']>
// Varje lag har en egen form och ett nummer, så att färg aldrig behövs för att skilja dem åt.
const teamName = (team: number) => `${['▲', '●', '■'][team]} Lag ${team + 1}`

// Lagen med sina spelare, före start och i resultatet.
function Teams({ match, names = [], scores }: { match: Match, names?: string[], scores?: boolean }) {
  return (
    <ul className="drawing-teams">
      {match.teams.map((seats, team) => (
        <li key={team} data-current={!scores && team === match.team || undefined}>
          <strong>{teamName(team)}</strong>{scores && <> · {match.scores[team]} ord</>}
          <span>{seats.map(seat => names[seat - 1]).join(', ')}</span>
        </li>
      ))}
    </ul>
  )
}

// TV:n: en stor teckning i mitten. Rätt svar visas kort, och ordet som inte hanns med när tiden är slut.
export function DrawingTv({ drawing, names }: { drawing: Drawing, names?: string[] }) {
  const { match } = drawing
  if (match?.result) return (
    <section className="drawing drawing-tv" data-stage="result" aria-label="Rita-gissa">
      <p className="drawing-answer" role="status">
        <strong>{match.result.winners.map(teamName).join(' och ')} vinner</strong> · {match.result.share} tomtepengar var
      </p>
      <Teams match={match} names={names} scores />
    </section>
  )
  // Före varje tur visas lagen och vem som står på tur.
  if (match && drawing.stage === 'waiting') return (
    <section className="drawing drawing-tv" data-stage={drawing.stage} aria-label="Rita-gissa">
      <p className="drawing-answer" role="status">{names?.[match.drawer - 1]} ritar för {teamName(match.team)}</p>
      <Teams match={match} names={names} />
    </section>
  )
  const seconds = drawing.remaining === undefined ? undefined : Math.ceil(drawing.remaining / 1000)
  return (
    <section className="drawing drawing-tv" data-stage={drawing.stage} aria-label="Rita-gissa">
      <p className="drawing-status" role="status">{match && `${teamName(match.team)} · `}{drawing.away ? <span>⏸ Väntar på ritaren</span> : STATUS[drawing.stage]}{seconds !== undefined && drawing.stage !== 'finished' && <span aria-label={`${seconds} sekunder kvar`}> · {seconds} s</span>}</p>
      {(drawing.stage === 'drawing' || drawing.stage === 'finished') && <p className="drawing-score">Laget har klarat {drawing.solved} ord</p>}
      <Board strokes={drawing.strokes} live={drawing.live} />
      {/* Nyckeln gör att visningen börjar om för varje nytt rätt svar. */}
      {drawing.stage === 'drawing' && drawing.answer && <p key={drawing.solved} className="drawing-answer drawing-right" role="status">Rätt svar: <strong>{drawing.answer}</strong></p>}
      {drawing.stage === 'finished' && drawing.word && <p className="drawing-answer">Ordet var: <strong>{drawing.word}</strong></p>}
    </section>
  )
}

// Mobilen: ritaren trycker på Jag är redo, ser ordet och ritar med fingret. Andra ser bara att de ska titta på TV:n.
export function DrawingMobile({ drawing, ready, send, preview, right, skip, undo, clear, paused }: {
  drawing: Drawing, ready: () => void, send: (stroke: Stroke) => void, preview?: (stroke: Stroke) => void,
  right: (nr: number) => void, skip: (nr: number) => void, undo: (nr: number) => void, clear: (nr: number) => void, paused?: boolean
}) {
  const [color, setColor] = useState(DEFAULT_COLOR)
  const [width, setWidth] = useState(DEFAULT_WIDTH)
  const current = useRef<Point[] | null>(null)
  // Bara fingret som började strecket får fortsätta och avsluta det.
  const finger = useRef<number | null>(null)
  // Ett streck hör till ordet det påbörjades på. Byts ordet under tiden hamnar det inte på den nya teckningen.
  const startedOn = useRef(drawing.nr)
  const [live, setLive] = useState<Point[] | null>(null)
  // Det pågående strecket skickas högst var tionde millisekund, så att TV:n följer med utan att översvämmas (#732).
  const lastPreview = useRef(0)
  const { match } = drawing
  if (match?.result) {
    const won = match.mine !== undefined && match.result.winners.includes(match.mine)
    return (
      <p className="drawing-team" role="status">
        {won ? `Ditt lag vann! Du får ${match.result.share} tomtepengar.` : `${match.result.winners.map(teamName).join(' och ')} vann.`}
      </p>
    )
  }
  const team = match?.mine !== undefined && <p className="drawing-team">Du är med i {teamName(match.mine)}</p>
  if (!drawing.drawer) return <div className="drawing">{team}<p role="status">Titta på TV:n.</p></div>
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
    const now = Date.now()
    if (preview && now - lastPreview.current >= 100) {
      lastPreview.current = now
      preview({ points: current.current, color: COLORS[color].name, width: WIDTHS[width].px })
    }
  }

  return (
    <section className="drawing drawing-mobile" data-stage={drawing.stage} aria-label="Rita-gissa">
      {drawing.stage === 'waiting' && <>
        {team}
        <p role="status">Du ritar. Tryck när du är redo.</p>
        <button className="drawing-main" onClick={ready}>Jag är redo</button>
      </>}
      {drawing.stage === 'reading' && <p role="status">Läs ordet. Klockan startar snart.</p>}
      {drawing.stage === 'finished' && <p role="status">Tiden är slut.</p>}
      {/* Rätt står bredvid ordet, så att allt ryms på 320×568. */}
      {drawing.word && <div className="drawing-head">
        <p className="drawing-word" data-testid="drawing-word">{drawing.word}</p>
        {drawing.clip && (drawing.stage === 'reading' || drawing.stage === 'drawing') && <ReadAloud key={drawing.clip} clip={drawing.clip} />}
        {drawingNow && <button className="drawing-main" onClick={() => right(drawing.nr)}>Rätt</button>}
      </div>}
      <Board strokes={drawing.strokes} live={live && startedOn.current === drawing.nr ? { points: live, color: COLORS[color].name, width: WIDTHS[width].px } : null}
        interactive={drawingNow} onPointerDown={down} onPointerMove={move} onPointerUp={event => { if (current.current && event.pointerId === finger.current) finish() }} />
      {drawingNow && <div className="drawing-tools">
        <div className="drawing-pen" role="group" aria-label="Penna">
          {COLORS.map((item, index) => (
            <button key={item.name} className="drawing-color" aria-label={item.name} aria-pressed={index === color}
              style={{ background: item.css, color: item.check }} onClick={() => setColor(index)}>{index === color ? '✓' : ''}</button>
          ))}
          {WIDTHS.map((item, index) => (
            <button key={item.name} className="drawing-width" aria-label={`Tjocklek ${item.name}`} aria-pressed={index === width}
              onClick={() => setWidth(index)}><span style={{ height: item.px }} /></button>
          ))}
        </div>
        <div className="drawing-edit" role="group" aria-label="Ångra och börja om">
          <button className="drawing-tool" aria-label="Ångra" title="Ångra" disabled={drawing.strokes.length === 0} onClick={() => undo(drawing.nr)}>↶</button>
          <button className="drawing-tool" aria-label="Börja om" title="Börja om" disabled={drawing.strokes.length === 0} onClick={() => clear(drawing.nr)}>↻</button>
        </div>
        {!drawing.skipped && <button className="drawing-skip" aria-label="Hoppa över ordet" title="Hoppa över ordet" onClick={() => skip(drawing.nr)}>⏭</button>}
      </div>}
    </section>
  )
}
