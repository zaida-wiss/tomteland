import { useState } from 'react'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { ElfPortrait } from './ElfPortrait'
import { blandaOrdning } from './wyrOrder'
import './wyr.css'

type Wyr = NonNullable<GameView['wyr']>
type Profile = Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo'>
type Props = { wyr: Wyr, names?: string[], profiles: Profile[], send: (pick: number, guess: number) => void, next: () => void }

// Formerna syns även utan färgseende.
const SYMBOLS = ['▲', '●', '■', '◆', '★']

function Portrait({ seat, profiles, view = 'face' }: { seat: number, profiles: Profile[], view?: 'face' | 'full' }) {
  const profile = profiles.find(p => p.seat === seat)
  return profile ? <span className="wyr-portrait" data-view={view}><ElfPortrait id={profile.id} face={profile.face} photo={profile.photo} view={view} /></span> : null
}

const outcomes = [
  { symbol: '🔍', text: 'Bara min gissning var rätt', amount: 50 },
  { symbol: '🎯', text: 'Bara den andra gissade rätt om mig', amount: 50 },
  { symbol: '🔍🎯', text: 'Jag gissade rätt och någon gissade rätt om mig', amount: 100 }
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
      <div className="wyr-options">
        {wyr.options.map((text, option) => (
          <div key={option} className="wyr-option" data-testid={`wyr-option-${option}`}>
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
export function WyrMobile({ wyr, names = [], profiles, send, next }: Props) {
  const [pick, setPick] = useState<number>()
  const [guess, setGuess] = useState<number>()
  const [shownQuestion, setShownQuestion] = useState(wyr.question)
  // Alternativen ligger i slumpad ruta på varje telefon och fråga; symbolen följer alternativet, så TV:n går att matcha.
  const [order, setOrder] = useState(() => blandaOrdning(wyr.options.length))
  // Nästa fråga börjar utan förval.
  if (shownQuestion !== wyr.question) { setShownQuestion(wyr.question); setOrder(blandaOrdning(wyr.options.length)); setPick(undefined); setGuess(undefined) }
  if (!wyr.me) return <p role="status">Titta på TV:n.</p>
  const buddyName = names[wyr.me.buddy - 1]
  const reveal = wyr.stage === 'reveal'
  const choices = (value: number | undefined, set: (n: number) => void, label: string, disabled: boolean) => (
    <div role="group" aria-label={label} className="wyr-choices">
      {order.map(option => (
        <button key={option} aria-pressed={value === option} disabled={disabled} onClick={() => set(option)}>
          <span aria-hidden="true" className="wyr-symbol">{SYMBOLS[option]}</span><span>{wyr.options[option]}</span>
        </button>
      ))}
      {/* Sjätte rutan är tom och reserverad (ägaren): där ska nissarna placeras ut senare. */}
      <div className="wyr-slot" aria-hidden="true" data-testid="wyr-slot" />
    </div>
  )
  return (
    <div className="wyr wyr-mobile" data-stage={wyr.stage}>
      <small className="wyr-count">Fråga {wyr.question} av {wyr.total}</small>
      <h2 className="wyr-question">{wyr.text}</h2>
      {reveal ? (
        <>
          <p role="status">Titta på TV:n: nu syns var alla ställde sig.</p>
          {wyr.me.answered
            ? <p role="status" className="wyr-waiting"><span aria-hidden="true">⌛</span> Väntar på de andra</p>
            : <button className="wyr-main" onClick={next}>Nästa fråga</button>}
        </>
      ) : wyr.me.answered ? (
        <>
          <p role="status" className="wyr-waiting"><span aria-hidden="true">⌛</span> Väntar på de andra</p>
          </>
      ) : (
        <>
            <h3>Ställ din nisse</h3>
          {choices(pick, setPick, 'Din plats', false)}
          <h3 className="wyr-buddy"><Portrait seat={wyr.me.buddy} profiles={profiles} /> Var står {buddyName}?</h3>
          {choices(guess, setGuess, `Din gissning om ${buddyName}`, false)}
          <button className="wyr-main" disabled={pick === undefined || guess === undefined}
            onClick={() => { if (pick !== undefined && guess !== undefined) send(pick, guess) }}>Klar</button>
        </>
      )}
    </div>
  )
}
