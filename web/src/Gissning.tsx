import { useEffect, useState } from 'react'
import type { GameView } from '@tomteland/shared'
import { complete, resultText, tiebreakText, winnerText, type Val } from './gissningstext'
import { Ansikte } from './Ansikte'
import { GissningsVal, type Profiles } from './GissningsVal'
import { SymbolButton } from './Icon'
import { misstankar } from './misstankar'
import { kvarValda, urBoken } from './urBoken'
import './gissning.css'

type Props = {
  guess: NonNullable<GameView['guess']>
  profiles: Profiles
  nissar?: GameView['nissar']
  send: (culprit: string, item: string, place: string, motive: string) => void
  /** Marginalens Gissa-symbol öppnar och stänger. */
  open: boolean
  close?: () => void
  /** Rummets misstankebok, som valen hämtas ur (#1366). */
  rum?: string
}

// Gissning på mobilen: fyra val, en huvudknapp och en bekräftelse. Valen finns kvar när den stängs.
export function Gissning({ guess, nissar, profiles, send, open, close, rum }: Props) {
  const [valt, setVal] = useState<Val>({})
  const [confirming, setConfirming] = useState(false)
  if (!open || !guess.canGuess) return null
  const options = rum ? urBoken(guess.options, misstankar(localStorage, rum), nissar) : guess.options
  const val = kvarValda(valt, options)
  return (
    <div className="gissning">
      {!confirming && (
        <GissningsVal options={options} val={val} change={setVal} profiles={profiles} nissar={nissar}>
          <button className="gissning-huvud nasta" disabled={!complete(val)} onClick={() => setConfirming(true)}>Gissa</button>
        </GissningsVal>
      )}
      {confirming && (
        <div className="gissning-val" role="group" aria-label="Bekräfta gissning">
          <p>Skicka gissningen? Du kan bara göra det tidiga försöket en gång. Nästa försök kommer i finalen.</p>
          <div className="gissning-rad">
            <button className="gissning-huvud nasta" aria-label="Skicka gissningen" onClick={() => {
              send(val.culprit!, val.item!, val.place!, val.motive!)
              setConfirming(false)
              setVal({})
              close?.()
            }}>✓ Skicka</button>
            <SymbolButton name="close" label="Ändra gissningen" onClick={() => setConfirming(false)} />
          </div>
        </div>
      )}
    </div>
  )
}

// Syns för alla, även TV:n: bara antal rätt, aldrig vilka delar.
export function GissningsResultat({ results, names, profiles }: { results: NonNullable<GameView['guessResults']>, names?: string[], profiles?: Profiles }) {
  return (
    <ul className="gissning-resultat" role="status" aria-label="Gissningar">
      {results.map((result, index) => <li key={index}><Ansikte seat={result.seat} profiles={profiles} />🔎 {resultText(result, names)}</li>)}
    </ul>
  )
}

const SYNS = 15000
const nyckel = (result: { seat: number, correct: number }) => `${result.seat}:${result.correct}`

// Ett nytt resultat visas en stund och går sedan undan (#1367). Det står kvar i spelboken.
export function NyaGissningar({ results, names, profiles, phase, hidden, closable }: Partial<Parameters<typeof GissningsResultat>[0]> & { phase?: string, hidden?: boolean, closable?: boolean }) {
  const [sedda, setSedda] = useState<string[]>([])
  const nya = results?.filter(result => !sedda.includes(nyckel(result))) ?? []
  const vantar = hidden ? '' : nya.map(nyckel).join()
  // Ett nytt spel i samma rum börjar om.
  useEffect(() => { if (phase === 'intro') setSedda([]) }, [phase])
  useEffect(() => {
    if (!vantar) return
    const timer = window.setTimeout(() => setSedda(alla => [...alla, ...vantar.split(',')]), SYNS)
    return () => window.clearTimeout(timer)
  }, [vantar])
  if (hidden || !nya.length) return null
  return (
    <div className="gissning-nytt">
      <GissningsResultat results={nya} names={names} profiles={profiles} />
      {closable && <SymbolButton name="close" label="Stäng resultatet" onClick={() => setSedda(alla => [...alla, ...nya.map(nyckel)])} />}
    </div>
  )
}

// Spelet är avgjort i förtid. Syns samtidigt på TV:n och i alla telefoner.
export function Vinnare({ winner, names, profiles }: { winner: number, names?: string[], profiles?: Profiles }) {
  return <div className="vinnare-ruta">
    <Ansikte seat={winner} profiles={profiles} />
    <p className="vinnare" role="status"><span aria-hidden="true">🏆</span> {winnerText(winner, names)}</p>
  </div>
}

// Flera rätta med lika högsta saldo: ingen vinner förrän utslaget (#127) är spelat.
export function Lika({ tied, names, profiles }: { tied: number[], names?: string[], profiles?: Profiles }) {
  return <p className="vinnare" role="status">
    <span className="lika-ansikten">{tied.map(seat => <Ansikte key={seat} seat={seat} profiles={profiles} />)}</span>
    <span aria-hidden="true">⚖️</span> {tiebreakText(tied, names)}
  </p>
}
