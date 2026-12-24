import { useState } from 'react'
import type { GameView } from '@tomteland/shared'
import { complete, resultText, winnerText, type Val } from './gissningstext'
import { GissningsVal, type Profiles } from './GissningsVal'
import { SymbolButton } from './Icon'
import './gissning.css'

type Props = {
  guess: NonNullable<GameView['guess']>
  profiles: Profiles
  names?: string[]
  send: (seat: number, item: string, place: string, motive: string) => void
}

// Gissning på mobilen: fyra val, en huvudknapp och en bekräftelse.
export function Gissning({ guess, names, profiles, send }: Props) {
  const [open, setOpen] = useState(false)
  const [val, setVal] = useState<Val>({})
  const [confirming, setConfirming] = useState(false)
  if (!guess.canGuess) {
    return (
      <div className="gissning">
        <SymbolButton glyph="🔎" label="Inga försök kvar" className="gissning-knapp" disabled />
      </div>
    )
  }
  return (
    <div className="gissning">
      <SymbolButton glyph="🔎" label="Gissa vem som gjorde det" className="gissning-knapp" expanded={open} onClick={() => { setOpen(!open); setConfirming(false) }} />
      {open && !confirming && (
        <GissningsVal options={guess.options} val={val} change={setVal} profiles={profiles} names={names}>
          <button className="gissning-huvud nasta" disabled={!complete(val)} onClick={() => setConfirming(true)}>Gissa</button>
        </GissningsVal>
      )}
      {open && confirming && (
        <div className="gissning-val" role="group" aria-label="Bekräfta gissning">
          <p>Skicka gissningen? Du har {guess.attemptsLeft} försök kvar.</p>
          <div className="gissning-rad">
            <button className="gissning-huvud nasta" aria-label="Skicka gissningen" onClick={() => {
              send(val.culprit!, val.item!, val.place!, val.motive!)
              setConfirming(false)
              setOpen(false)
              setVal({})
            }}>✓ Skicka</button>
            <SymbolButton name="close" label="Ändra gissningen" onClick={() => setConfirming(false)} />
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
