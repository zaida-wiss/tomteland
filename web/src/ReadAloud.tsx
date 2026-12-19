import { useEffect, useRef, useState } from 'react'

type Props = { clips: string[] }

const delay = 2000

// Förinspelade nissröster ligger i spelet (web/public/audio). Texten på skärmen finns alltid kvar.
// Ett enda ljudobjekt återanvänds. Trycket låser upp det (tystnad), så mobilwebbläsare tillåter att
// klippen byts och spelas efter väntetiden och när klippen följer på varandra.
export function ReadAloud({ clips }: Props) {
  const [playing, setPlaying] = useState(false)
  const [missing, setMissing] = useState(false)
  const element = useRef<HTMLAudioElement | undefined>(undefined)
  const timer = useRef<number | undefined>(undefined)
  const key = clips.join()

  function stop() {
    window.clearTimeout(timer.current)
    const sound = element.current
    if (sound) {
      sound.onended = null
      sound.onerror = null
      sound.pause()
    }
    setPlaying(false)
  }

  function fail() {
    stop()
    setMissing(true)
  }

  function playClip(sound: HTMLAudioElement, index: number) {
    if (index >= clips.length) return stop()
    sound.onended = () => playClip(sound, index + 1)
    sound.onerror = fail
    sound.src = `/audio/${clips[index]}.mp3`
    sound.currentTime = 0
    sound.play().catch(fail)
  }

  function start() {
    stop()
    const sound = element.current ??= new Audio()
    sound.volume = 0.4
    setMissing(false)
    setPlaying(true)
    // Låser upp ljudet i själva trycket och ger spelaren tid att lyfta telefonen mot örat.
    sound.onended = null
    sound.onerror = null
    sound.src = '/audio/tystnad.mp3'
    sound.play().catch(() => {})
    timer.current = window.setTimeout(() => playClip(sound, 0), delay)
  }

  useEffect(() => stop, [key])

  return (
    <div className="read-aloud">
      <small className="hint">Lyft luren mot örat</small>
      {playing
        ? <button onClick={stop}>Stoppa uppläsning</button>
        : <button onClick={start}>🔊 Läs upp</button>}
      {missing && <small role="status">Uppläsningen är inte inspelad än. Läs texten på skärmen.</small>}
    </div>
  )
}
