import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'

export function ReadAloud({ clip }: { clip: string }) {
  const audio = useRef<HTMLAudioElement | null>(null)
  const [missing, setMissing] = useState(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => () => { audio.current?.pause() }, [])

  function toggle() {
    if (audio.current) {
      audio.current.pause()
      audio.current = null
      setPlaying(false)
      return
    }

    const sound = new Audio()
    audio.current = sound
    sound.src = `/audio/${clip}.mp3`
    sound.volume = 0.4
    setMissing(false)
    setPlaying(true)
    function finish(failed: boolean) {
      if (audio.current !== sound) return
      audio.current = null
      setPlaying(false)
      setMissing(failed)
    }
    sound.onended = () => finish(false)
    sound.play().catch(() => finish(true))
  }

  const label = playing ? 'Stoppa uppläsning' : 'Läs upp'

  return (
    <div className="read-aloud">
      <small>Använd hörlurar så att andra inte hör.</small>
      <button onClick={toggle} aria-label={label} title={label}><Icon name={playing ? 'stop' : 'sound'} /></button>
      {missing && <small role="status">Kunde inte spela upp. Läs uppdraget på skärmen.</small>}
    </div>
  )
}
