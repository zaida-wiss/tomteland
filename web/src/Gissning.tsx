import { useState } from 'react'
import { ElfPortrait } from './ElfPortrait'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { complete, nisseName, resultText, winnerText, type Val } from './gissning'
import './gissning.css'

type Props = {
  guess: NonNullable<GameView['guess']>
  profiles: Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo'>[]
  names?: string[]
  send: (seat: number, item: string, place: string, motive: string) => void
}

const FIELDS = [
  { key: 'item', symbol: '🎁', label: 'Föremål' },
  { key: 'place', symbol: '📍', label: 'Plats' },
  { key: 'motive', symbol: '💭', label: 'Motiv' }
] as const

// Gissning på mobilen: fyra val, en huvudknapp och en bekräftelse som visar kostnaden.
export function Gissning({ guess, names, profiles, send }: Props) {
  const [open, setOpen] = useState(false)
  const [val, setVal] = useState<Val>({})
  const [confirming, setConfirming] = useState(false)
  const selected = profiles.find(profile => profile.seat === val.culprit)
  const none = guess.attemptsLeft === 0
  if (none || !guess.canGuess) {
    return (
      <div className="gissning">
        <button className="gissning-knapp" disabled aria-label={none ? 'Inga försök kvar' : `Behöver ${guess.cost} tomtepengar för att gissa`}>
          🔎 {none ? 'Inga försök kvar' : `Behöver ${guess.cost} 🪙`}
        </button>
      </div>
    )
  }
  return (
    <div className="gissning">
      <button className="gissning-knapp" aria-expanded={open} aria-label="Gissa vem som gjorde det" onClick={() => { setOpen(!open); setConfirming(false) }}>🔎 Gissa</button>
      {open && !confirming && (
        <div className="gissning-val">
          <label>
            <span aria-hidden="true">{selected ? <ElfPortrait {...selected} /> : '🕵️'}</span>
            <select aria-label="Skyldig" value={val.culprit ?? ''} onChange={event => setVal({ ...val, culprit: Number(event.target.value) })}>
              <option value="" disabled>Skyldig</option>
              {guess.options.culprit.map(seat => <option key={seat} value={seat}>{nisseName(seat, names)}</option>)}
            </select>
          </label>
          {FIELDS.map(({ key, symbol, label }) => (
            <label key={key}>
              <span aria-hidden="true">{symbol}</span>
              <select aria-label={label} value={val[key] ?? ''} onChange={event => setVal({ ...val, [key]: event.target.value })}>
                <option value="" disabled>{label}</option>
                {guess.options[key].map(option => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
          ))}
          <button className="gissning-huvud" disabled={!complete(val)} onClick={() => setConfirming(true)}>Gissa</button>
        </div>
      )}
      {open && confirming && (
        <div className="gissning-val" role="group" aria-label="Bekräfta gissning">
          <p>Gissa för {guess.cost} 🪙? Du har {guess.attemptsLeft} försök kvar.</p>
          <div className="gissning-rad">
            <button className="gissning-huvud" aria-label="Skicka gissningen" onClick={() => {
              send(val.culprit!, val.item!, val.place!, val.motive!)
              setConfirming(false)
              setOpen(false)
              setVal({})
            }}>✓ Skicka</button>
            <button aria-label="Ändra gissningen" onClick={() => setConfirming(false)}>✕ Ändra</button>
          </div>
        </div>
      )}
    </div>
  )
}

// Syns för alla, även TV:n: bara antal rätt, aldrig vilka delar.
export function GissningsResultat({ results, names }: { results: NonNullable<GameView['guessResults']>, names?: string[] }) {
  return (
    <ul className="gissning-resultat" role="status" aria-label="Gissningar">
      {results.map((result, index) => <li key={index}>🔎 {resultText(result, names)}</li>)}
    </ul>
  )
}

// Spelet är avgjort i förtid. Syns samtidigt på TV:n och i alla telefoner.
export function Vinnare({ winner, names }: { winner: number, names?: string[] }) {
  return <p className="vinnare" role="status"><span aria-hidden="true">🏆</span> {winnerText(winner, names)}</p>
}
