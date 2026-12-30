// Rösten i ett telefonsamtal (#1224). Ljudet startar i trycket på gröna luren och spelas i samtalsläge, så att
// det hörs i luren vid örat där webbläsaren klarar det. Ingen mikrofon används och ingen behörighet efterfrågas.
import { duckWhile } from './julmusik'
import type { Clip } from './wyrReadAloud'

export type CallSound = { playing: boolean, failed: boolean }
type Voice = Clip & { paused: boolean }
type Session = { type: string }

// Audio Session API finns i Safari från iOS 16.4. 'play-and-record' är det läge ett webbsamtal har, och på iPhone
// går ljudet då till luren. Specen lovar inte vart ljudet går, så det provas på enhet (MOBIL_SPEC). Android saknar
// API:et, och där går det inte att välja lur alls.
const audioSession = () => (globalThis.navigator as { audioSession?: Session } | undefined)?.audioSession

export function createCallVoice(options: {
  create?: () => Voice
  session?: () => Session | undefined
  onChange: (state: CallSound) => void
}) {
  const session = options.session ?? audioSession
  // Ett enda element: iPhone låter det spela vidare och om igen när det en gång har startats av ett tryck.
  let audio: Voice | undefined
  let queue: string[] = []
  let playing = false
  let turn = 0

  function end(failed: boolean) {
    queue = []
    playing = false
    const current = session()
    if (current) current.type = 'auto'
    options.onChange({ playing, failed })
  }
  function element() {
    if (audio) return audio
    audio = (options.create ?? (() => new Audio() as unknown as Voice))()
    audio.volume = 0.4
    duckWhile(audio as Partial<EventTarget>)
    audio.onended = () => { if (playing) next() }
    // Tystad av ett annat klipp (#1132).
    audio.onpause = () => { if (playing && audio!.paused && !audio!.ended) end(false) }
    return audio
  }
  function next() {
    const clip = queue.shift()
    if (!clip) return end(false)
    const sound = element()
    const current = session()
    if (current) current.type = 'play-and-record'
    sound.src = `/audio/${clip}.mp3`
    playing = true
    options.onChange({ playing, failed: false })
    const mine = ++turn
    // Ett avbrutet play() avvisas också, och räknas bara om inget nytt har börjat.
    sound.play().catch(() => { if (playing && mine === turn) end(true) })
  }
  function stop() {
    if (!playing) return
    end(false)
    audio?.pause()
  }
  return {
    play(clips: string[]) {
      stop()
      queue = [...clips]
      next()
    },
    add(clips: string[]) {
      queue.push(...clips)
      if (!playing) next()
    },
    stop
  }
}
