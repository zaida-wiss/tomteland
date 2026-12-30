import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'
import { duckWhile } from './julmusik'

// `shared`: uppläsningen är för hela rummet, på TV:n, så hörlurstipset behövs inte.
export function ReadAloud({ clip, shared, name = 'Läs upp' }: { clip: string, shared?: boolean, name?: string }) {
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
    duckWhile(sound)
    // Flera delar sammanfogade med plus spelas i följd (ledtrådarna, #497).
    const parts = clip.split('+')
    let at = 0
    sound.src = `/audio/${parts[at]}.mp3`
    sound.volume = 0.4
    setMissing(false)
    setPlaying(true)
    function finish(failed: boolean) {
      if (audio.current !== sound) return
      audio.current = null
      setPlaying(false)
      setMissing(failed)
    }
    sound.onended = () => {
      if (audio.current !== sound || ++at >= parts.length) return finish(false)
      sound.src = `/audio/${parts[at]}.mp3`
      sound.play().catch(() => finish(true))
    }
    // Tystad av ett annat klipp (#1132).
    sound.onpause = () => { if (!sound.ended) finish(false) }
    sound.play().catch(() => finish(true))
  }

  const label = playing ? 'Stoppa uppläsning' : name

  return (
    <div className="read-aloud">
      {!shared && <small>Använd hörlurar så att andra inte hör.</small>}
      <button onClick={toggle} aria-label={label} title={label}><Icon name={playing ? 'stop' : 'sound'} /></button>
      {missing && <small role="status">Kunde inte spela upp. {shared ? 'Läs texten' : 'Läs uppdraget'} på skärmen.</small>}
    </div>
  )
}
