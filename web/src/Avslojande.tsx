import { useEffect, useState } from 'react'
import type { GameView } from '@tomteland/shared'
import { Ansikte } from './Ansikte'
import { ElfPortrait } from './ElfPortrait'
import { Vinnare } from './Gissning'
import type { Profiles } from './GissningsVal'
import { elfName, nisseName } from './gissningstext'
import { caption, Picture } from './Valslista'
import './avslojande.css'

const LAST = 3

type Props = { winner: number, reveal: NonNullable<GameView['reveal']>, profiles: Profiles, names?: string[], nissar?: GameView['nissar'], visat?: (hela: boolean, clip?: string) => void }

// TV:ns avslöjande (#128) i beslutad ordning: vinnaren, lösningen, sambanden och sist alla profiler.
export function Avslojande({ winner, reveal, profiles, names, nissar, visat }: Props) {
  const [step, setStep] = useState(0)
  // Berättaren läser upp hur det gick till (#1390) och väntar med slutorden tills sista steget syns (#1383).
  useEffect(() => {
    visat?.(step === LAST, step === 2 ? reveal.clip : undefined)
    return () => visat?.(false)
  }, [step, visat, reveal.clip])
  const culprit = profiles.find(p => p.id === reveal.culprit)
  return (
    <div className="avslojande" role="group" aria-label="Avslöjandet" data-step={step}>
      <div aria-live="polite">
        {step === 0 && <Vinnare winner={winner} names={names} profiles={profiles} />}
        {step === 1 && <dl className="losning">
          <div><dt>Vem</dt><dd className="losning-vem"><ElfPortrait {...culprit} id={reveal.culprit} view="head" />{elfName(reveal.culprit, nissar)}</dd></div>
          <div><dt>Vad</dt><dd><span className="losning-bild" aria-hidden="true">🎁</span>{caption(reveal.item)}</dd></div>
          <div><dt>Var</dt><dd><span className="losning-bild" aria-hidden="true"><Picture value={reveal.place} /></span>{caption(reveal.place)}</dd></div>
          <div><dt>Varför</dt><dd><span className="losning-bild" aria-hidden="true"><Picture value={reveal.motive} /></span>{caption(reveal.motive)}</dd></div>
        </dl>}
        {/* Mysteriets förklaring (#1275). Mord och kidnappning har ingen än. */}
        {step === 2 && <><h3>Så hänger det ihop</h3><p className="forklaring">{reveal.story ?? 'Den berättelsen är inte skriven än.'}</p></>}
        {step === LAST && <ul className="nissar ansiktslista" aria-label="Alla nissar">
          {profiles.map(profile => <li key={profile.seat}><Ansikte seat={profile.seat} profiles={profiles} /><span className="nisse-namn">{nisseName(profile.seat, names)}</span></li>)}
        </ul>}
      </div>
      {step < LAST && <button type="button" className="nasta" onClick={() => setStep(step + 1)}>Nästa</button>}
    </div>
  )
}
