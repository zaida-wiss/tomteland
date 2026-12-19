import { useEffect, useRef, useState } from 'react'

type Props = { clips: string[] }

// Förinspelade nissröster ligger i spelet (web/public/audio). Texten på skärmen finns alltid kvar.
export function ReadAloud({ clips }: Props) {
  const [playing, setPlaying] = useState(false)
  const [missing, setMissing] = useState(false)
  const current = useRef<HTMLAudioElement | undefined>(undefined)
  const key = clips.join()

  function stop() {
    current.current?.pause()
    current.current = undefined
    setPlaying(false)
  }

  function play(index = 0) {
    if (index >= clips.length) return stop()
    const sound = new Audio(`/audio/${clips[index]}.mp3`)
    sound.volume = 0.4
    sound.onended = () => play(index + 1)
    sound.onerror = () => {
      stop()
      setMissing(true)
    }
    current.current = sound
    setPlaying(true)
    setMissing(false)
    sound.play().catch(() => {
      stop()
      setMissing(true)
    })
  }

  useEffect(() => stop, [key])

  return (
    <div className="read-aloud">
      {playing
        ? <strong role="status">Lyft luren mot örat</strong>
        : <small>Använd hörlurar eller håll telefonen mot örat så att ingen annan hör.</small>}
      {playing
        ? <button onClick={stop}>Stoppa uppläsning</button>
        : <button onClick={() => play()}>🔊 Läs upp</button>}
      {missing && <small role="status">Uppläsningen är inte inspelad än. Läs texten på skärmen.</small>}
    </div>
  )
}
