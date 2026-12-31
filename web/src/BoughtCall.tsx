import { useEffect, useReducer, useRef, useState } from 'react'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { ElfPicker } from './ElfPicker'
import { Bild } from './Bild'
import { ElfPortrait } from './ElfPortrait'
import { beep, enableBell } from './sound'
import { CallSoundButton } from './CallSoundButton'
import { useCallVoice } from './useCallVoice'
import { LaggPa, Lurar } from './Lurar'
import type { CallSound } from './callVoice'
import { callDelay, startBought, stepBought, type BoughtPhase } from './boughtCallSequence'
import './bought-call.css'

type Call = NonNullable<GameView['call']>
type Profile = Pick<ElfProfile, 'id' | 'face' | 'photo'>

// Knapparna i fönstret kring minispelet: ett samtal, med listan över alla bybor (#217), eller ett uppdrag (#219).
// Priset syns före köpet. Samtal går att köpa flera gånger (#1325), uppdrag bara en gång per plats.
// Namn med det fasta priset under, likadant i auktionen och detektivstugan (#1283). På auktionen (`auktion`) blir de gråa
// med förklaring i stället för att försvinna.
export function CallShop({ call, profiles, buy, buyMission, auktion }: { call: Call, profiles: Profile[], buy: (villager: string) => void, buyMission: () => void, auktion?: boolean }) {
  const [open, setOpen] = useState(false)
  const [picked, setPicked] = useState<number>()
  // Ett samtal köpt utanför detektivstugan ringer först där (#1117). På auktionen står knapparna kvar, grå.
  const queued = 'Samtalet är köpt och kommer i detektivstugan.'
  if (call.queued && !auktion) return <p className="call-queued">{queued}</p>
  // Utan ny ledtråd (#1349) går bara Uppdrag att köpa.
  const buyable = call.open || !!call.none
  if (!buyable && !auktion) return null
  const poor = call.coins < call.price
  const off = poor || !buyable
  const villagers = call.villagers ?? []
  const chosen = picked === undefined ? undefined : villagers[picked]
  return (
    <div className="call-shop">
      {([['call', 'Samtal', () => setOpen(true)], ['mission', 'Uppdrag', buyMission]] as const).map(([bild, name, click]) => {
        const label = `Köp ett ${name.toLowerCase()} · ${call.price} tomtepengar`
        return (
          <button key={bild} type="button" disabled={off || (bild === 'mission' ? call.mission === false : call.none)} onClick={click} aria-label={label}>
            <Bild name={bild} /><span><span>{name}</span><span>{`${call.price} tomtepengar`}</span></span>
          </button>
        )
      })}
      {/* Saldot står redan högst upp vid symbolen. Här står bara varför knapparna är gråa. */}
      {off && <p className={call.queued ? 'call-queued' : undefined}>{call.queued ? queued : buyable ? 'Du har inte råd.' : 'Du har redan köpt på den här platsen.'}</p>}
      {!off && call.none && <p>Nissarna har inget nytt att berätta.</p>}
      {!off && call.mission === false && <p>Uppdrag går inte att köpa efter ett samtal här.</p>}
      {open && !off && !call.none && (
        <div className="call-sheet" role="dialog" aria-label="Välj vem du vill ringa">
          <h2>Vem vill du ringa?</h2>
          <p>{call.price} tomtepengar.</p>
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

export function BoughtCallView({ call, portrait, phase, sound, onAnswer, onSound, onHangUp }: {
  call: NonNullable<Call['active']>
  portrait?: Profile
  phase: BoughtPhase
  sound?: CallSound
  onAnswer: () => void
  onSound?: () => void
  onHangUp: () => void
}) {
  return (
    <section className="anonymous-call call-sheet" aria-live="polite">
      <div className="call-bild"><ElfPortrait id={call.villager} face={portrait?.face} photo={portrait?.photo} /></div>
      <h2>{phase === 'ringing' ? `${call.name} ringer` : call.name}</h2>
      {phase === 'declined' && <p className="anonymous-call-message">Jag är upptagen, kan jag ringa upp om en stund?</p>}
      {phase === 'ringing' && <Lurar onAnswer={onAnswer} />}
      {(phase === 'talking' || phase === 'clue') && <p className="anonymous-call-message">Hej, det är {call.name}.</p>}
      {(phase === 'talking' || phase === 'clue') && call.allergy && <p className="anonymous-call-message">{call.allergy.text}</p>}
      {phase === 'clue' && <p className="anonymous-call-message">{call.clue}</p>}
      {(phase === 'talking' || phase === 'clue') && <CallSoundButton sound={sound} onClick={() => onSound?.()} />}
      {phase === 'clue' && <LaggPa onClick={onHangUp} />}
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

  // Hälsningen startar i trycket på gröna luren (#1224). Ledtråden läses när texten kommer.
  const { voice, sound } = useCallVoice()
  const told = useRef(false)
  useEffect(() => {
    if (state.phase !== 'clue' || told.current) return
    told.current = true
    voice.add(call.clip.split('+'))
  }, [state.phase, voice, call.clip])

  // Nissens presentation: hälsningen och, för den som har en, allergin (#1148).
  const hello = [call.hello, ...call.allergy ? [call.allergy.clip] : []]

  return <BoughtCallView call={call} portrait={portrait} phase={state.phase} sound={sound} onHangUp={onHangUp}
    onAnswer={() => {
      enableBell()
      voice.play(['samtal-lyft', ...hello])
      dispatch({ type: 'answer' })
    }}
    onSound={() => {
      if (sound.playing) voice.stop()
      else voice.play(['samtal-lyft', ...hello, ...state.phase === 'clue' ? call.clip.split('+') : []])
    }} />
}
