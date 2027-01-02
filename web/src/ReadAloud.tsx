import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'
import { duckWhile } from './julmusik'
import { isMuted, onMuteChange } from './sound'

// `shared`: uppläsningen är för hela rummet, på TV:n, så hörlurstipset behövs inte.
// `auto`: TV:n läser upp av sig själv när det blir sant eller klippet byts (#1407). Skrivs bara på TV:n, aldrig på mobilen.
// `dold`: ingen knapp, där vyn inte har plats för den.
export function ReadAloud({ clip, shared, auto, dold, name = 'Läs upp' }: { clip: string, shared?: boolean, auto?: boolean, dold?: boolean, name?: string }) {
  const audio = useRef<HTMLAudioElement | null>(null)
  const [missing, setMissing] = useState(false)
  const [playing, setPlaying] = useState(false)

  function stop() {
    audio.current?.pause()
    audio.current = null
    setPlaying(false)
  }

  useEffect(() => () => { audio.current?.pause() }, [])
  useEffect(() => {
    if (!auto || isMuted()) return
    // Webbläsaren tillåter bara ljud efter ett första tryck, till exempel när TV:n har laddats om. Då läses det efter trycket.
    // `click`, inte `pointerdown`: knappens egen hantering kommer först, så att ett tryck på ljudknappen inte startar och stoppar direkt.
    const retry = () => { if (!audio.current && !isMuted()) start() }
    start(() => document.addEventListener('click', retry, { once: true }))
    const offMute = onMuteChange(() => { if (isMuted()) stop() })
    return () => { offMute(); document.removeEventListener('click', retry); stop() }
  }, [auto, clip])

  function start(blocked?: () => void) {
    audio.current?.pause()
    const sound = new Audio()
    audio.current = sound
    duckWhile(sound)
    // Flera delar sammanfogade med plus spelas i följd (ledtrådarna, #497).
    const parts = clip.split('+')
    let at = 0
    sound.src = `/audio/${parts[at]}.mp3`
    // På TV:n ska hela rummet höra.
    sound.volume = auto === undefined ? 0.4 : 1
    setMissing(false)
    setPlaying(true)
    function finish(failed: boolean) {
      if (audio.current !== sound) return
      audio.current = null
      setPlaying(false)
      setMissing(failed)
    }
    function fail(error: unknown) {
      const asleep = !!blocked && error instanceof DOMException && error.name === 'NotAllowedError'
      if (asleep && audio.current === sound) blocked()
      finish(!asleep)
    }
    sound.onended = () => {
      if (audio.current !== sound || ++at >= parts.length) return finish(false)
      sound.src = `/audio/${parts[at]}.mp3`
      sound.play().catch(fail)
    }
    // Tystad av ett annat klipp (#1132).
    sound.onpause = () => { if (!sound.ended) finish(false) }
    sound.play().catch(fail)
  }

  if (dold) return null
  const label = playing ? 'Stoppa uppläsning' : name

  return (
    <div className="read-aloud">
      {!shared && <small>Använd hörlurar så att andra inte hör.</small>}
      <button onClick={() => playing ? stop() : start()} aria-label={label} title={label}><Icon name={playing ? 'stop' : 'sound'} /></button>
      {missing && <small role="status">Kunde inte spela upp. {shared ? 'Läs texten' : 'Läs uppdraget'} på skärmen.</small>}
    </div>
  )
}
