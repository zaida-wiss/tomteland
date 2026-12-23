import { useEffect, useRef, useState } from 'react'
import { isMuted, onMuteChange } from './sound'
import { alvar, type Alv } from './alvar'
import './narrator.css'

// Alven som berättar. Står utanför Tomtebyn och berättar bara vad som händer där.
export function NarratorElf({ speaking, alv = alvar[0] }: { speaking: boolean, alv?: Alv }) {
  return <img className={'narrator-elf' + (speaking ? ' speaking' : '')} src="/alvar/berattare.webp"
    alt="Berättaren, en alv" data-alv={alv.id} data-namn={alv.namn} />
}

// Hur mycket av texten som syns när klippet har spelat en andel av sin längd.
export function visibleText(text: string, progress: number) {
  if (progress >= 1) return text
  return text.slice(0, Math.floor(text.length * Math.max(0, progress))).trimEnd()
}

// Texten skrivs ut medan alven pratar, som en textning. Skärmläsare får hela texten direkt.
export function Transcript({ text, progress }: { text: string, progress: number }) {
  return (
    <p className="transcript" aria-label={text}>
      <span aria-hidden="true">{visibleText(text, progress)}</span>
    </p>
  )
}

// Texten nere på skärmen. På TV:n skrivs den ut med klippet, i mobilen visas den direkt (progress 1) (#346).
export function NarrationCaption({ text, progress = 1, tv = false }: { text: string, progress?: number, tv?: boolean }) {
  return <div className={'narration-caption' + (tv ? ' tv' : '')}><Transcript text={text} progress={progress} /></div>
}

// Början av texten, kortad vid ett ordgräns (#346).
export function forhandsvisning(text: string, max = 40) {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const word = cut.lastIndexOf(' ')
  return (word > 0 ? cut.slice(0, word) : cut).trimEnd() + '…'
}

// I mobilen: en smal rad med början av berättarens text. Öppnas vid tryck för hela texten (#346).
export function NarrationStrip({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  return (
    <button type="button" className="narration-strip" aria-expanded={open} aria-label="Berättaren"
      onClick={() => setOpen(!open)}>
      <span aria-hidden="true">🎙️ </span>{open ? text : forhandsvisning(text)}
    </button>
  )
}

// Spelar berättarens klipp när TV:n byter vy. Följer TV:ns ljudknapp och startar av sig själv.
// onProgress får andelen av klippet som spelats (0–1) och onEnd anropas en gång när det är slut.
// Är ljudet av, blockerat eller saknas går tiden ändå, utifrån textens längd (fallbackMs).
export function Narrator({ clip, alv, fallbackMs = 6000, onProgress, onEnd }: {
  clip?: string, alv?: Alv, fallbackMs?: number, onProgress?: (progress: number) => void, onEnd?: () => void
}) {
  const audio = useRef<HTMLAudioElement | null>(null)
  const [speaking, setSpeaking] = useState(false)
  const [muted, setMuted] = useState(isMuted())
  const progress = useRef(onProgress)
  const end = useRef(onEnd)
  progress.current = onProgress
  end.current = onEnd
  useEffect(() => onMuteChange(() => setMuted(isMuted())), [])
  useEffect(() => {
    audio.current?.pause()
    setSpeaking(false)
    if (!clip) return
    let finished = false
    let simulated: number | undefined
    const finish = () => {
      if (finished) return
      finished = true
      window.clearInterval(simulated)
      progress.current?.(1)
      end.current?.()
    }
    const simulate = () => {
      if (simulated !== undefined || finished) return
      const began = Date.now()
      simulated = window.setInterval(() => {
        const share = (Date.now() - began) / fallbackMs
        progress.current?.(Math.min(1, share))
        if (share >= 1) finish()
      }, 100)
    }
    progress.current?.(0)
    if (muted) {
      simulate()
      return () => { finished = true; window.clearInterval(simulated) }
    }
    const sound = new Audio(`/audio/${clip}.mp3`)
    audio.current = sound
    sound.onplaying = () => { window.clearInterval(simulated); simulated = undefined; setSpeaking(true) }
    sound.ontimeupdate = () => { if (sound.duration) progress.current?.(Math.min(1, sound.currentTime / sound.duration)) }
    sound.onpause = () => setSpeaking(false)
    sound.onended = () => { setSpeaking(false); finish() }
    sound.onerror = () => { setSpeaking(false); simulate() }
    const start = () => { void sound.play().catch(() => {}) }
    // Webbläsare tillåter bara ljud efter första tryck. Då börjar berättaren om, ifall klippet inte hunnit spelas.
    sound.play().catch(() => { document.addEventListener('pointerdown', start, { once: true }); simulate() })
    return () => { finished = true; window.clearInterval(simulated); document.removeEventListener('pointerdown', start); sound.pause() }
  }, [clip, muted, fallbackMs])
  return <div className="narrator"><NarratorElf speaking={speaking} alv={alv} /></div>
}
