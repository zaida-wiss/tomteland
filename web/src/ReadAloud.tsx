import { useEffect, useRef, useState } from 'react'

type Props = { clips: string[] }

const delay = 2000
// Paus efter att den som visar fått veta att det är hens tur, innan uppdraget läses upp.
const gap = 3000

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
    sound.onended = () => {
      if (index + 1 >= clips.length) return stop()
      timer.current = window.setTimeout(() => playClip(sound, index + 1), gap)
    }
    sound.onerror = fail
    sound.src = `/audio/${clips[index]}.mp3`
    sound.currentTime = 0
    // Blockerar webbläsaren ljudet (inget tryck än) står knappen kvar. Annat fel betyder att klippet saknas.
    sound.play().catch(error => error?.name === 'NotAllowedError' ? stop() : fail())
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

  // Uppläsningen startar av sig själv. Webbläsare som kräver tryck först lämnar knappen kvar.
  useEffect(() => { start(); return stop }, [key])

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
