import { useState } from 'react'
import type { GameView } from '@tomteland/shared'
import { ElfPortrait } from './ElfPortrait'
import { Vinnare } from './Gissning'
import type { Profiles } from './GissningsVal'
import { nisseName } from './gissningstext'
import { caption, Picture } from './Valslista'
import './avslojande.css'

const LAST = 3

type Props = { winner: number, reveal: NonNullable<GameView['reveal']>, profiles: Profiles, names?: string[] }

// TV:ns avslöjande (#128) i beslutad ordning: vinnaren, lösningen, sambanden och sist alla profiler.
export function Avslojande({ winner, reveal, profiles, names }: Props) {
  const [step, setStep] = useState(0)
  const culprit = profiles.find(p => p.seat === reveal.culprit)
  return (
    <div className="avslojande" role="group" aria-label="Avslöjandet" data-step={step}>
      <div aria-live="polite">
        {step === 0 && <Vinnare winner={winner} names={names} />}
        {step === 1 && <dl className="losning">
          <div><dt>Vem</dt><dd>{culprit && <ElfPortrait {...culprit} />}{nisseName(reveal.culprit, names)}</dd></div>
          <div><dt>Vad</dt><dd><span className="losning-bild" aria-hidden="true">🎁</span>{caption(reveal.item)}</dd></div>
          <div><dt>Var</dt><dd><span className="losning-bild" aria-hidden="true"><Picture value={reveal.place} /></span>{caption(reveal.place)}</dd></div>
          <div><dt>Varför</dt><dd><span className="losning-bild" aria-hidden="true"><Picture value={reveal.motive} /></span>{caption(reveal.motive)}</dd></div>
        </dl>}
        {/* Platshållare tills berättelsepaketet (#11) förklarar sambanden. */}
        {step === 2 && <><h3>Så hänger det ihop</h3><p>Den berättelsen är inte skriven än.</p></>}
        {step === LAST && <ul className="nissar" aria-label="Alla nissar">
          {profiles.map(profile => <li key={profile.seat}><ElfPortrait {...profile} /><span>{nisseName(profile.seat, names)}</span></li>)}
        </ul>}
      </div>
      {step < LAST && <button type="button" className="nasta" onClick={() => setStep(step + 1)}>Nästa</button>}
    </div>
  )
}
