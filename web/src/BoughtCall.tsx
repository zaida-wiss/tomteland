import { useEffect, useReducer, useState } from 'react'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { ElfPicker } from './ElfPicker'
import { Bild } from './Bild'
import { ElfPortrait } from './ElfPortrait'
import { beep } from './sound'
import { callDelay, startBought, stepBought, type BoughtPhase } from './boughtCallSequence'
import './bought-call.css'

type Call = NonNullable<GameView['call']>
type Profile = Pick<ElfProfile, 'id' | 'face' | 'photo'>

// Knapparna i fönstret kring minispelet: ett samtal, med listan över alla bybor (#217), eller ett uppdrag (#219).
// Priset syns före köpet, och det blir bara ett av dem per plats.
export function CallShop({ call, profiles, buy, buyMission }: { call: Call, profiles: Profile[], buy: (villager: string) => void, buyMission: () => void }) {
  const [open, setOpen] = useState(false)
  const [picked, setPicked] = useState<number>()
  // Ett samtal köpt utanför detektivstugan ringer först där (#1117).
  if (call.queued) return <p className="call-queued">Samtalet är köpt och kommer i detektivstugan.</p>
  if (!call.open) return null
  const poor = call.coins < call.price
  const villagers = call.villagers ?? []
  const chosen = picked === undefined ? undefined : villagers[picked]
  return (
    <div className="call-shop">
      <button type="button" disabled={poor} onClick={() => setOpen(true)}><Bild name="call" /> Köp ett samtal · {call.price} tomtepengar</button>
      <button type="button" disabled={poor} onClick={buyMission}><Bild name="mission" /> Köp ett uppdrag · {call.price} tomtepengar</button>
      {poor && <p>Du har {call.coins} tomtepengar.</p>}
      {open && !poor && (
        <div className="call-sheet" role="dialog" aria-label="Välj vem du vill ringa">
          <h2>Vem vill du ringa?</h2>
          <p>{call.price} tomtepengar. Du har {call.coins}.</p>
          <ElfPicker label="Bybor" selected={picked} onPick={setPicked}
            choices={villagers.map((villager, seat) => {
              const player = profiles.find(p => p.id === villager.id)
              return { seat, id: villager.id, name: villager.name, face: player?.face, photo: player?.photo }
            })} />
          <div className="call-sheet-val">
            <button type="button" onClick={() => { setOpen(false); setPicked(undefined) }}>Avstå</button>
            <button type="button" className="nasta" disabled={!chosen} onClick={() => { buy(chosen!.id); setOpen(false) }}>
              {chosen ? `Ring ${chosen.name}` : 'Ring'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export function BoughtCallView({ call, portrait, phase, onAnswer, onHangUp }: {
  call: NonNullable<Call['active']>
  portrait?: Profile
  phase: BoughtPhase
  onAnswer: () => void
  onHangUp: () => void
}) {
  return (
    <section className="anonymous-call call-sheet" aria-live="polite">
      <div className="call-bild"><ElfPortrait id={call.villager} face={portrait?.face} photo={portrait?.photo} /></div>
      <h2>{phase === 'ringing' ? `${call.name} ringer` : call.name}</h2>
      {phase === 'declined' && <p className="anonymous-call-message">Jag är upptagen, kan jag ringa upp om en stund?</p>}
      {phase === 'ringing' && (
        <div className="anonymous-call-buttons">
          <button type="button" className="call-answer" aria-label="Svara" onClick={onAnswer}>📞</button>
        </div>
      )}
      {(phase === 'talking' || phase === 'clue') && <p className="anonymous-call-message">Hej, det är {call.name}.</p>}
      {phase === 'clue' && (
        <>
          <p className="anonymous-call-message">{call.clue}</p>
          <button type="button" className="nasta" onClick={onHangUp}>Lägg på</button>
        </>
      )}
    </section>
  )
}

export function BoughtCall({ call, portrait, onHangUp }: { call: NonNullable<Call['active']>, portrait?: Profile, onHangUp: () => void }) {
  const [state, dispatch] = useReducer(stepBought, undefined, () => startBought(callDelay()))

  useEffect(() => {
    if (state.phase !== 'declined' && state.phase !== 'talking') return
    const timer = window.setInterval(() => dispatch({ type: 'tick', ms: 100 }), 100)
    return () => window.clearInterval(timer)
  }, [state.phase])

  useEffect(() => {
    if (state.phase !== 'ringing') return
    const ring = () => {
      navigator.vibrate?.([400, 200, 400])
      beep([440], 0.4)
    }
    ring()
    const timer = window.setInterval(ring, 2000)
    return () => window.clearInterval(timer)
  }, [state.phase])

  return <BoughtCallView call={call} portrait={portrait} phase={state.phase} onHangUp={onHangUp}
    onAnswer={() => dispatch({ type: 'answer' })} />
}
