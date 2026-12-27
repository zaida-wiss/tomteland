import { useRef, useState, type PointerEvent } from 'react'
import type { GameView } from '@tomteland/shared'
import { useCountdown } from './GissaTiden'
import './drawing.css'
import { ReadyCall } from './ReadyCall'
import { ReadAloud } from './ReadAloud'
import { useListen } from './useListen'
import { Icon } from './Icon'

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

// Utslag (#511): vilka lag som delar förstaplatsen och spelar om.
const playoffText = (teams: number[]) => `Utslag mellan ${teams.map(teamName).join(' och ')}`

// Varje rätt ord ger var och en i laget 50 tomtepengar (#905), samma belopp som servern delar ut.
const teamCoins = (match: Match, team: number) => match.scores[team] * 50

// Lagen med sina spelare, före start och i resultatet.
function Teams({ match, names = [], scores }: { match: Match, names?: string[], scores?: boolean }) {
  return (
    <ul className="drawing-teams">
      {match.teams.map((seats, team) => (
        <li key={team} data-current={!scores && team === match.team || undefined}>
          <strong>{teamName(team)}</strong>{scores && <> · {match.scores[team]} ord · {teamCoins(match, team)} tomtepengar var</>}
          <span>{seats.map(seat => names[seat - 1]).join(', ')}</span>
        </li>
      ))}
    </ul>
  )
}

// Servern skickar bara en vy vid händelser, så sekunderna räknas ner här (#737).
function Seconds({ remaining, paused }: { remaining: number, paused?: boolean }) {
  const seconds = useCountdown(remaining, paused)
  return <span aria-label={`${seconds} sekunder kvar`}> · {seconds} s</span>
}

// TV:n: en stor teckning i mitten. Rätt svar visas kort, och ordet som inte hanns med när tiden är slut.
export function DrawingTv({ drawing, names, paused, live }: { drawing: Drawing, names?: string[], paused?: boolean, live?: Stroke }) {
  const { match } = drawing
  if (match?.result) return (
    <section className="drawing drawing-tv" data-stage="result" aria-label="Rita-gissa">
      <p className="drawing-answer" role="status">
        <strong>{match.result.winners.length ? `${match.result.winners.map(teamName).join(' och ')} vinner` : 'Rita-gissa är slut'}</strong>
      </p>
      <Teams match={match} names={names} scores />
    </section>
  )
  // Före varje tur visas lagen och vem som står på tur.
  if (match && drawing.stage === 'waiting') return (
    <section className="drawing drawing-tv" data-stage={drawing.stage} aria-label="Rita-gissa">
      <p className="drawing-answer" role="status">{names?.[match.drawer - 1]} ritar för {teamName(match.team)}</p>
      {match.playoff && <p className="drawing-score">{playoffText(match.playoff)}</p>}
      <Teams match={match} names={names} />
    </section>
  )
  return (
    <section className="drawing drawing-tv" data-stage={drawing.stage} aria-label="Rita-gissa">
      <p className="drawing-status" role="status">{match?.playoff && 'Utslag · '}{match && `${teamName(match.team)} · `}{STATUS[drawing.stage]}{drawing.remaining !== undefined && drawing.stage !== 'finished' && <Seconds remaining={drawing.remaining} paused={paused || drawing.away} />}</p>
      {drawing.away && <p className="drawing-answer" role="status"><span aria-hidden="true">⏳</span> Väntar på att ritaren ansluter igen</p>}
      {drawing.protest && <p className="drawing-score" role="status">{drawing.protest.active
        ? `Protest pågår. ${drawing.protest.votesLeft === 1 ? '1 röst saknas' : `${drawing.protest.votesLeft ?? 0} röster saknas`}.`
        : 'De andra lagen kan protestera.'}</p>}
      {(drawing.stage === 'drawing' || drawing.stage === 'finished') && <p className="drawing-score">Laget har klarat {drawing.solved} ord{match && ` · ${teamCoins(match, match.team)} tomtepengar var`}</p>}
      <Board strokes={drawing.strokes} live={drawing.stage === 'drawing' ? live : undefined} />
      {/* Nyckeln gör att visningen börjar om för varje nytt rätt svar. */}
      {drawing.stage === 'drawing' && drawing.answer && <p key={drawing.solved} className="drawing-answer drawing-right" role="status">Rätt svar: <strong>{drawing.answer}</strong></p>}
      {drawing.stage === 'finished' && drawing.word && <p className="drawing-answer">Ordet var: <strong>{drawing.word}</strong></p>}
    </section>
  )
}

// Protesten (#508): först en knapp, sedan kryssar man för orden som inte ska räknas.
function Protest({ protest, open, vote }: { protest: NonNullable<Drawing['protest']>, open?: () => void, vote?: (words: number[]) => void }) {
  const [picked, setPicked] = useState<number[]>([])
  const { listen, playing } = useListen()
  if (protest.can) return <button className="drawing-main" onClick={open}>Protestera</button>
  if (!protest.active) return null
  if (!protest.words) return <p role="status">Protest pågår.</p>
  return (
    <fieldset className="drawing-protest">
      <legend>Vilka ord ska inte räknas?</legend>
      {protest.words.map((word, index) => (
        <div key={index} className="drawing-ord">
          <label>
            <input type="checkbox" checked={picked.includes(index)}
              onChange={() => setPicked(now => now.includes(index) ? now.filter(i => i !== index) : [...now, index])} />
            {word}
          </label>
          {/* #929: en egen knapp, så att den som lyssnar inte kryssar för ordet. */}
          {protest.clips?.[index] && <button type="button" className="symbol-button" aria-label={`Lyssna på: ${word}`} title={`Lyssna på: ${word}`}
            onClick={() => listen(protest.clips![index]!)}><Icon name={playing === protest.clips[index] ? 'stop' : 'sound'} /></button>}
        </div>
      ))}
      <button className="drawing-main nasta" onClick={() => vote?.(picked)}>Skicka</button>
    </fieldset>
  )
}

// Mobilen: ritaren trycker på Jag är redo, ser ordet och ritar med fingret. Andra ser bara att de ska titta på TV:n.
export function DrawingMobile({ drawing, ready, send, right, skip, paused, sendLive, undo, clear, protest, vote }: {
  drawing: Drawing, ready: () => void, send: (stroke: Stroke) => void,
  right: (nr: number) => void, skip: (nr: number) => void, paused?: boolean,
  sendLive?: (stroke: Stroke) => void, undo?: (nr: number) => void, clear?: (nr: number) => void,
  protest?: () => void, vote?: (words: number[]) => void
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
  const { match } = drawing
  if (match?.result) {
    const won = match.mine !== undefined && match.result.winners.includes(match.mine)
    return (
      <p className="drawing-team" role="status">
        {won ? 'Ditt lag vann!' : match.result.winners.length ? `${match.result.winners.map(teamName).join(' och ')} vann.` : 'Rita-gissa är slut.'}
        {match.mine !== undefined && ` Ditt lag har fått ${teamCoins(match, match.mine)} tomtepengar var.`}
      </p>
    )
  }
  const team = match?.mine !== undefined && <p className="drawing-team">{match.playoff && `${playoffText(match.playoff)}. `}Du är med i {teamName(match.mine)} · {teamCoins(match, match.mine)} tomtepengar var</p>
  const protesting = drawing.protest && <Protest key={drawing.nr} protest={drawing.protest} open={protest} vote={vote} />
  if (!drawing.drawer) return <div className="drawing">{team}{!drawing.protest?.words && <p role="status">Titta på TV:n.</p>}{protesting}</div>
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

  return (
    <section className="drawing drawing-mobile" data-stage={drawing.stage} aria-label="Rita-gissa">
      {drawing.stage === 'waiting' && <>
        {team}
        <p role="status">Du ritar. Tryck när du är redo.</p>
        <ReadyCall label="Jag är redo" onReady={ready} />
      </>}
      {drawing.stage === 'reading' && <p role="status">Läs ordet. Klockan startar snart.</p>}
      {drawing.stage === 'finished' && <p role="status">Tiden är slut.</p>}
      {protesting}
      {/* Rätt står bredvid ordet, så att allt ryms på 320×568. */}
      {drawing.word && <div className="drawing-head">
        <p className="drawing-word" data-testid="drawing-word">{drawing.word}</p>
        {/* Nyckeln stoppar ljudet när ordet byts, och knappen försvinner när turen är slut. */}
        {drawing.clip && <ReadAloud key={drawing.clip} clip={drawing.clip} />}
        {drawingNow && <button className="drawing-main nasta" onClick={() => right(drawing.nr)}>Rätt</button>}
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
        <button className="drawing-skip" aria-label="Ångra" title="Ångra" onClick={() => undo?.(drawing.nr)}>↩︎</button>
        <button className="drawing-skip" aria-label="Börja om" title="Börja om" onClick={() => clear?.(drawing.nr)}>✕</button>
        {!drawing.skipped && <button className="drawing-skip" aria-label="Hoppa över ordet" title="Hoppa över ordet" onClick={() => skip(drawing.nr)}>⏭</button>}
      </div>}
    </section>
  )
}
