import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { isMuted, onMuteChange } from './sound'
import { alvar, type Alv } from './alvar'
import './narrator.css'
import { duckWhile, onTalk, someoneTalking } from './julmusik'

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
// Resten av texten är osynlig men tar plats, så att rutan inte hoppar.
export function Transcript({ text, progress }: { text: string, progress: number }) {
  const shown = visibleText(text, progress)
  return (
    <p className="transcript" aria-label={text}>
      <span aria-hidden="true">{shown}</span><span className="kommande" aria-hidden="true">{text.slice(shown.length)}</span>
    </p>
  )
}

// Berättarens sista ord när spelet har avslutats och servern inte längre skickar någon text.
export const SLUTORD = 'Och så är sagan slut. Tack för att ni spelade. Ni var, ska jag säga, rätt underhållande. Ses nästa jul.'

// Rutan står kvar en stund när hon har pratat klart, så att alla hinner läsa färdigt.
const READ_ON = 3000

// Glasrutan bredvid berättaren i TV:ns nedre marginal (#582).
export function NarrationCaption({ text, progress = 1 }: { text: string, progress?: number }) {
  const [gone, setGone] = useState(false)
  const done = progress >= 1
  useEffect(() => {
    setGone(false)
    if (!done) return
    const timer = window.setTimeout(() => setGone(true), READ_ON)
    return () => window.clearTimeout(timer)
  }, [text, done])
  // Spelet får veta hur hög rutan är och håller sig ovanför den så länge den syns.
  const box = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!box.current) return
    const style = document.documentElement.style
    const measure = () => style.setProperty('--berattare-hojd', `${box.current?.offsetHeight ?? 0}px`)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box.current)
    return () => { observer.disconnect(); style.removeProperty('--berattare-hojd') }
  }, [gone])
  return gone ? null : <div className="narration-caption" ref={box}>
    <Transcript text={text} progress={progress} /></div>
}

// I mobilen medan berättaren pratar. Spelaren kan ändå byta vy (#583). Står meningen redan på skärmen, till exempel
// efter Klar eller i resultatet, göms raden, så att den bara sägs en gång (#1379).
export function TittaPaTv() {
  const rad = useRef<HTMLParagraphElement>(null)
  const [sagt, setSagt] = useState(false)
  useLayoutEffect(() => {
    const egen = rad.current!
    const yta = egen.closest('main') ?? document.body
    // Av två sådana här rader får den första stå kvar.
    const kolla = () => setSagt([...yta.querySelectorAll('p')].some(p => p !== egen && p.textContent?.includes('Titta på TV:n') &&
      (!p.matches('.titta-pa-tv') || !!(egen.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_PRECEDING))))
    kolla()
    const observer = new MutationObserver(kolla)
    observer.observe(yta, { childList: true, subtree: true, characterData: true })
    return () => observer.disconnect()
  }, [])
  return <p ref={rad} role="status" className="titta-pa-tv" hidden={sagt}>Titta på TV:n</p>
}

// Spelar berättarens klipp när TV:n byter vy. Följer TV:ns ljudknapp och startar av sig själv.
// onProgress får andelen av klippet som spelats (0–1) och onEnd anropas en gång när det är slut.
// Är ljudet av, blockerat eller saknas går tiden ändå, utifrån textens längd (fallbackMs).
// `aside`: ett skämt eller tips. Talar något annat hoppas det över (onSkip) i stället för att prata i munnen på det.
export function Narrator({ clip, alv, fallbackMs = 6000, aside, onProgress, onEnd, onSkip }: {
  clip?: string, alv?: Alv, fallbackMs?: number, aside?: boolean, onProgress?: (progress: number) => void, onEnd?: () => void, onSkip?: () => void
}) {
  const audio = useRef<HTMLAudioElement | null>(null)
  const [speaking, setSpeaking] = useState(false)
  const [muted, setMuted] = useState(isMuted())
  const progress = useRef(onProgress)
  const end = useRef(onEnd)
  const skip = useRef(onSkip)
  skip.current = onSkip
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
    const drop = () => { skip.current?.(); finish() }
    if (aside && someoneTalking()) { drop(); return }
    progress.current?.(0)
    if (muted) {
      simulate()
      return () => { finished = true; window.clearInterval(simulated) }
    }
    // ”namn+replik” (#1108) spelas i följd. Alla laddas direkt, så att det inte blir någon lucka. Texten följer det sista.
    const sounds = clip.split('+').map(part => Object.assign(new Audio(`/audio/${part}.mp3`), { preload: 'auto' }))
    let at = 0
    const play = () => sounds[at]!.play()
    const start = () => { void play().catch(() => {}) }
    sounds.forEach((sound, i) => {
      const last = i === sounds.length - 1
      duckWhile(sound, aside)
      sound.onplaying = () => { window.clearInterval(simulated); simulated = undefined; setSpeaking(true) }
      sound.ontimeupdate = () => { if (last && sound.duration) progress.current?.(Math.min(1, sound.currentTime / sound.duration)) }
      // Tystad av ett annat klipp (#1132): repliken räknas som sagd, så att spelet inte väntar på den.
      sound.onpause = () => { if (!sound.ended) { setSpeaking(false); finish() } }
      sound.onended = () => {
        if (!last) { at++; audio.current = sounds[at]!; start(); return }
        setSpeaking(false)
        finish()
      }
      sound.onerror = () => { setSpeaking(false); simulate() }
    })
    audio.current = sounds[0]!
    const stop = aside ? onTalk(() => { if (!finished && someoneTalking(...sounds)) { sounds.forEach(sound => { sound.onended = null; sound.pause() }); setSpeaking(false); drop() } }) : undefined
    // Webbläsare tillåter bara ljud efter första tryck. Då börjar berättaren om, ifall klippet inte hunnit spelas.
    play().catch(() => { document.addEventListener('pointerdown', start, { once: true }); simulate() })
    return () => { finished = true; stop?.(); window.clearInterval(simulated); document.removeEventListener('pointerdown', start); sounds.forEach(sound => { sound.onended = null; sound.onpause = null; sound.pause() }) }
  }, [clip, muted, fallbackMs])
  return <div className="narrator"><NarratorElf speaking={speaking} alv={alv} /></div>
}
