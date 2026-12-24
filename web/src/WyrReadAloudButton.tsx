import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'
import { playSequence, readAloudClips } from './wyrReadAloud'

// Det som läses upp just nu: frågan, eller svarets ursprungliga position (0–4).
export type Reading = 'fråga' | number | null

// En knapp som läser upp frågan och alla svar i den ordning rutorna visas. Kan tryckas hur många gånger som helst.
export function WyrReadAloud({ questionId, order, onReading }: { questionId: string, order: number[], onReading: (reading: Reading) => void }) {
  const stop = useRef<(() => void) | null>(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  // Byter fråga eller försvinner rutan (till exempel vid avslöjandet) avbryts uppläsningen.
  useEffect(() => () => { stop.current?.() }, [])

  function toggle() {
    if (stop.current) return stop.current()
    setFailed(false)
    setPlaying(true)
    stop.current = playSequence(readAloudClips(questionId, order), {
      onStep: index => onReading(index === 0 ? 'fråga' : order[index - 1]),
      onEnd: result => {
        stop.current = null
        setPlaying(false)
        onReading(null)
        if (result === 'failed') setFailed(true)
      }
    })
  }

  const label = playing ? 'Stoppa uppläsning' : 'Läs upp'

  // Diskret symbol i marginalen bredvid frågan. Ingen egen rad, så att bara frågan syns ovanför rutorna.
  return (
    <div className="wyr-listen">
      <button onClick={toggle} aria-label={label} title={label + '. Använd hörlurar så att andra inte hör.'}><Icon name={playing ? 'stop' : 'sound'} /></button>
      {failed && <small role="status" className="wyr-listen-failed">Kunde inte spela upp. Läs frågan på skärmen.</small>}
    </div>
  )
}
