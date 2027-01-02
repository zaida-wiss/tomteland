import { useRef, useState, type PointerEvent } from 'react'
import { ReadyButton } from './ReadyCall'
import { Vantevy } from './Vantevy'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { ElfPortrait } from './ElfPortrait'
import { blandaOrdning } from './wyrOrder'
import { ReadAloud } from './ReadAloud'
import { WyrReadAloud, type Reading } from './WyrReadAloudButton'
import './wyr.css'

type Wyr = NonNullable<GameView['wyr']>
type Profile = Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo'>
type Props = { wyr: Wyr, names?: string[], profiles: Profile[], send: (pick: number, guess: number) => void, next: () => void }

// Formerna syns även utan färgseende.
const SYMBOLS = ['▲', '●', '■', '◆', '★']

function Portrait({ seat, profiles, view = 'face' }: { seat: number, profiles: Profile[], view?: 'face' | 'full' | 'stand' }) {
  const profile = profiles.find(p => p.seat === seat)
  return profile ? <span className="wyr-portrait" data-view={view}><ElfPortrait id={profile.id} face={profile.face} photo={profile.photo} view={view} /></span> : null
}

// Frågor med färdiga svarsbilder, `web/public/wyr/<frågans id>-<svarets nummer>.webp`. Alla 40 frågor har bilder (#939).
const MED_BILD = new Set(['1A', '1B', '1C', '1D', '1E', '2A', '2B', '2C', '2D', '2E', '3A', '3B', '3C', '3D', '3E', '4A', '4B', '4C', '4D', '4E', '5A', '5B', '5C', '5D', '5E', '6A', '6B', '6C', '6D', '6E', '7A', '7B', '7C', '7D', '7E', '8A', '8B', '8C', '8D', '8E'])

// Bilden är dekoration bredvid svarstexten. Går den inte att hämta tas den bort och rutan ser ut som utan bild.
function WyrBild({ question, option }: { question?: string, option: number }) {
  const [missing, setMissing] = useState(false)
  if (!question || !MED_BILD.has(question) || missing) return null
  return <img className="wyr-bild" src={`/wyr/${question}-${option}.webp`} alt="" draggable={false} onError={() => setMissing(true)} />
}

// Beloppen följer WYR_POINTS på servern, inklusive 3 för att ha svarat (#1241).
const outcomes = [
  { symbol: '🔍', text: 'Bara min gissning var rätt', amount: 8 },
  { symbol: '🎯', text: 'Bara den andra gissade rätt om mig', amount: 5 },
  { symbol: '🔍🎯', text: 'Jag gissade rätt och någon gissade rätt om mig', amount: 10 }
]

function ResultName({ seat, name, hits = [] }: { seat: number, name: string, hits: Wyr['hits'] }) {
  const guessed = hits.some(hit => hit.guesser === seat)
  const matched = hits.some(hit => hit.buddy === seat)
  const result = guessed ? outcomes[matched ? 2 : 0] : matched ? outcomes[1] : undefined
  return (
    <span className="wyr-name" data-result={result?.symbol}>
      {name}
      {result && <span aria-label={result.text + ', +' + result.amount + ' tomtepengar'} role="img">{result.symbol} +{result.amount}</span>}
    </span>
  )
}

// TV:n: frågan stor i mitten, fem symbolrutor och nissarna som ställer sig vid avslöjandet.
export function WyrTv({ wyr, names = [], profiles }: Omit<Props, 'send' | 'next'>) {
  const reveal = wyr.stage === 'reveal'
  const seats = names.map((_, index) => index + 1)
  return (
    <div className="wyr wyr-tv" data-stage={wyr.stage}>
      <small className="wyr-count">Would you rather · fråga {wyr.question} av {wyr.total}</small>
      <h2 className="wyr-question">{wyr.text}</h2>
      {/* TV:n läser frågan (#1407). Svaren läser var och en i sin mobil, där de står i egen ordning. */}
      {!reveal && wyr.questionId && <ReadAloud clip={`wyr-fraga-${wyr.questionId}`} auto dold />}
      <div className="wyr-options">
        {wyr.options.map((text, option) => (
          <div key={option} className="wyr-option" data-testid={`wyr-option-${option}`}>
            <WyrBild key={wyr.questionId} question={wyr.questionId} option={option} />
            <span className="wyr-symbol" aria-hidden="true">{SYMBOLS[option]}</span>
            <span className="wyr-text">{text}</span>
            {reveal && (
              <span className="wyr-standing">
                {seats.filter(seat => wyr.positions?.[seat] === option).map(seat => (
                  <span key={seat} className="wyr-standing-elf" title={names[seat - 1]}>
                    <Portrait seat={seat} profiles={profiles} view="full" />
                    <ResultName seat={seat} name={names[seat - 1]} hits={wyr.hits} />
                  </span>
                ))}
              </span>
            )}
          </div>
        ))}
      </div>
      {reveal && <div className="wyr-key">
        {outcomes.map(result => (
          <span key={result.symbol} data-result={result.symbol}>{result.symbol} {result.text} · 🪙 +{result.amount}</span>
        ))}
        <span>Övriga som svarat · 🪙 +3</span>
      </div>}
      {!reveal && <p className="wyr-calm">Ingen tidsgräns. Alla väljer i lugn och ro.</p>}
      {reveal ? (
        <ul className="wyr-hits" aria-live="polite" data-testid="wyr-hits" aria-label="Träffar">
          {wyr.hits?.length
            ? wyr.hits.map(hit => (
              <li key={hit.guesser}>
                <Portrait seat={hit.guesser} profiles={profiles} />
                <span aria-hidden="true">🔍 ✓</span>
                <Portrait seat={hit.buddy} profiles={profiles} />
                <span className="wyr-sr">{names[hit.guesser - 1]} gissade rätt om {names[hit.buddy - 1]}</span>
              </li>
            ))
            : <li>Ingen gissade rätt den här gången.</li>}
        </ul>
      ) : null}
    </div>
  )
}

// Mobilen: välj din egen ruta, gissa var kompisen står, tryck Klar. Ingen ser vad du väljer.
type Piece = 'mine' | 'buddy'

export function WyrMobile({ wyr, names = [], profiles, send, next, mySeat }: Props & { mySeat?: number }) {
  const [pick, setPick] = useState<number>()
  const [guess, setGuess] = useState<number>()
  const board = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: number, x: number, y: number, moved: boolean } | null>(null)
  const [active, setActive] = useState<Piece>('mine')
  const [reading, setReading] = useState<Reading>(null)
  // Ny komponent per fråga. Samma blandning gäller för båda nissarna.
  const [order] = useState(() => blandaOrdning(wyr.options.length))
  if (!wyr.me || !mySeat) return <p role="status">Titta på TV:n.</p>
  const buddy = wyr.me.buddy
  const buddyName = names[buddy - 1]
  const reveal = wyr.stage === 'reveal'

  function place(piece: Piece, option: number) {
    if (piece === 'mine') {
      setPick(option)
      if (guess === undefined) setActive('buddy')
    } else setGuess(option)
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false }
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    const start = drag.current
    if (!start || start.id !== event.pointerId || !event.currentTarget.hasPointerCapture(event.pointerId)) return
    const dx = event.clientX - start.x, dy = event.clientY - start.y
    if (!start.moved && Math.hypot(dx, dy) < 5) return
    start.moved = true
    event.currentTarget.style.translate = `${dx}px ${dy}px`
  }

  function drop(event: PointerEvent<HTMLButtonElement>, piece: Piece) {
    if (drag.current?.id !== event.pointerId || !drag.current.moved) return
    // Vid delad ruta kan den andra nissen ligga ovanpå svarsknappen.
    const target = document.elementsFromPoint(event.clientX, event.clientY)
      .find(node => board.current?.contains(node) && node.hasAttribute('data-option'))
    if (target) place(piece, Number(target.getAttribute('data-option')))
  }

  function token(piece: Piece, seat: number, option: number | undefined) {
    const cell = option === undefined ? 5 : order.indexOf(option)
    const name = piece === 'mine' ? 'Din nisse' : 'Kompisens nisse'
    return (
      <button className="wyr-piece" data-piece={piece} data-start={option === undefined || undefined}
        style={{ gridColumn: cell % 2 + 1, gridRow: Math.floor(cell / 2) + 1 }}
        aria-label={`${name}, ${names[seat - 1]}, ${option === undefined ? 'startplats' : wyr.options[option]}`}
        aria-pressed={active === piece}
        onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={event => drop(event, piece)}
        onLostPointerCapture={event => { event.currentTarget.style.translate = '' }}
        onClick={event => { if (!event.detail || !drag.current?.moved) setActive(piece) }}>
        <Portrait seat={seat} profiles={profiles} view="stand" />
      </button>
    )
  }
  return (
    <div className="wyr wyr-mobile" data-stage={wyr.stage}>
      <small className="wyr-sr">Fråga {wyr.question} av {wyr.total}</small>
      <h2 className="wyr-question" data-reading={reading === 'fråga' || undefined}>{wyr.text}</h2>
      {reveal ? (
        <>
          {wyr.me.answered
            ? <Vantevy skickat="Du är klar för nästa fråga" />
            : <>
              <p role="status">Titta på TV:n: nu syns var alla ställde sig.</p>
              <ReadyButton text="Redo" onClick={next} />
            </>}
        </>
      ) : wyr.me.answered ? (
        <Vantevy />
      ) : (
        <>
          {wyr.questionId && <WyrReadAloud questionId={wyr.questionId} order={order} onReading={setReading} />}
          <div ref={board} className="wyr-board">
            <div role="group" aria-label={pick === undefined ? 'Din plats' : `Din plats · Din gissning om ${buddyName}`} className="wyr-choices">
              {order.map(option => (
                <button key={option} data-option={option} data-reading={reading === option || undefined} aria-pressed={(active === 'mine' ? pick : guess) === option}
                  onClick={() => place(active, option)}>
                  <WyrBild question={wyr.questionId} option={option} />
                  <span className="wyr-answer">
                    <span aria-hidden="true" className="wyr-symbol">{SYMBOLS[option]}</span>
                    <span>{wyr.options[option]}</span>
                  </span>
                </button>
              ))}
              <div className="wyr-slot" data-testid="wyr-slot">
                <h3 aria-live="polite" data-long={active === 'buddy' && buddyName && buddyName.length > 11 || undefined}>{active === 'mine' ? 'Placera din nisse' : `Placera din nissekompis ${buddyName}`}</h3>
              </div>
            </div>
            {token('mine', mySeat, pick)}
            {pick !== undefined && token('buddy', buddy, guess)}
          </div>
          <ReadyButton text="Klar" className="wyr-main" disabled={pick === undefined || guess === undefined}
            onClick={() => { if (pick !== undefined && guess !== undefined) send(pick, guess) }} />
        </>
      )}
    </div>
  )
}
