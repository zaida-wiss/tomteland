import { useEffect, useRef, useState } from 'react'
import { duckWhile } from './julmusik'

// Ett klipp i taget för flera små högtalare i samma vy. Ett nytt tryck på samma symbol stoppar.
export function useListen() {
  const audio = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState<string>()
  const [failed, setFailed] = useState(false)

  useEffect(() => () => { audio.current?.pause() }, [])

  function stop() {
    audio.current?.pause()
    audio.current = null
    setPlaying(undefined)
  }

  function listen(clip: string) {
    const again = playing === clip
    stop()
    setFailed(false)
    if (again) return
    const sound = new Audio()
    audio.current = sound
    duckWhile(sound)
    sound.src = `/audio/${clip}.mp3`
    sound.volume = 0.4
    setPlaying(clip)
    function finish(error: boolean) {
      if (audio.current !== sound) return
      audio.current = null
      setPlaying(undefined)
      setFailed(error)
    }
    sound.onended = () => finish(false)
    // Tystad av ett annat klipp (#1132).
    sound.onpause = () => { if (!sound.ended) finish(false) }
    sound.play().catch(() => finish(true))
  }

  return { listen, stop, playing, failed }
}
