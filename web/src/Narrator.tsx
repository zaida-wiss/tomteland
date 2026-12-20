import { useEffect, useRef, useState } from 'react'
import { isMuted, onMuteChange } from './sound'
import { alvar, type Alv } from './alvar'
import './narrator.css'

// Alven som berättar. Står utanför Tomtebyn och berättar bara vad som händer där.
export function NarratorElf({ speaking, alv = alvar[0] }: { speaking: boolean, alv?: Alv }) {
  return (
    <svg className={'narrator-elf' + (speaking ? ' speaking' : '')} viewBox="0 0 120 150" role="img" aria-label="Berättaren, en alv" data-alv={alv.id} data-namn={alv.namn}>
      <g className="sway">
        {alv.harLangd === 'lang' && <path d="M24 62Q14 104 30 128Q40 112 38 96Z M96 62Q106 104 90 128Q80 112 82 96Z" fill={alv.har} />}
        <path d="M18 148Q22 96 60 98Q98 96 102 148Z" fill={alv.rock} />
        <path d="M44 100Q60 118 76 100L70 96H50Z" fill="#c8a24a" />
        <path d="M18 148Q22 96 60 98" fill="none" stroke="#3a5f86" strokeWidth="2" />
        <path d="M30 60Q8 46 4 66Q8 80 28 78Z" fill="#e7b48a" stroke="#9d5f3d" strokeWidth="1.5" />
        <path d="M90 60Q112 46 116 66Q112 80 92 78Z" fill="#e7b48a" stroke="#9d5f3d" strokeWidth="1.5" />
        <ellipse cx="60" cy="72" rx="29" ry="31" fill="#f0c19a" stroke="#9d5f3d" strokeWidth="1.5" />
        <path d="M28 66Q26 30 60 24Q94 30 92 66Q84 48 60 46Q36 48 28 66Z" fill={alv.har} />
        <path d="M26 64Q24 18 62 6Q70 2 74 -4Q80 12 94 40Q96 56 94 66Q88 50 60 46Q34 50 26 64Z" fill={alv.hatt} />
        <path d="M30 58Q60 48 90 58" stroke="#c8a24a" strokeWidth="3" fill="none" />
        <g className="eyes">
          <ellipse className="eye" cx="48" cy="72" rx="4" ry="5" fill="#1b1b24" />
          <ellipse className="eye" cx="72" cy="72" rx="4" ry="5" fill="#1b1b24" />
        </g>
        <path d="M41 63Q48 59 55 63M65 63Q72 59 79 63" stroke="#4a2f22" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M60 74L56 84Q60 86 64 84Z" fill="#e0a37c" />
        <ellipse className="mouth" cx="60" cy="92" rx="8" ry="2" fill="#6a2a2a" />
        {alv.skagg && <path d="M40 82Q42 104 60 108Q78 104 80 82Q70 96 60 96Q50 96 40 82Z" fill="#cfd6df" opacity=".85" />}
        <circle cx="96" cy="124" r="9" fill="#ffd36b" className="glow" />
        <rect x="92" y="116" width="8" height="2" fill="#6b4a1e" />
      </g>
    </svg>
  )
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
