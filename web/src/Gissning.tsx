import { useState } from 'react'
import type { GameView } from '@tomteland/shared'
import { complete, resultText, winnerText, type Val } from './gissningstext'
import { GissningsVal, type Profiles } from './GissningsVal'
import './gissning.css'

type Props = {
  guess: NonNullable<GameView['guess']>
  profiles: Profiles
  names?: string[]
  send: (seat: number, item: string, place: string, motive: string) => void
}

// Gissning på mobilen: fyra val, en huvudknapp och en bekräftelse som visar kostnaden.
export function Gissning({ guess, names, profiles, send }: Props) {
  const [open, setOpen] = useState(false)
  const [val, setVal] = useState<Val>({})
  const [confirming, setConfirming] = useState(false)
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
        <GissningsVal options={guess.options} val={val} change={setVal} profiles={profiles} names={names}>
          <button className="gissning-huvud" disabled={!complete(val)} onClick={() => setConfirming(true)}>Gissa</button>
        </GissningsVal>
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
