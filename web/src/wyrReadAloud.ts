// Uppläsning av Would you rather på telefonen (#168). Klippen är förinspelade (npm run voice).
import { duckWhile } from './julmusik'

export type Clip = { src: string, volume: number, ended?: boolean, onended: (() => void) | null, onpause?: (() => void) | null, play(): Promise<void>, pause(): void }
export type Result = 'done' | 'stopped' | 'failed'

// Frågan först, sedan svaren i den ordning rutorna visas: vänster till höger och uppifrån ned.
// `ordning[i]` är svarets ursprungliga position (0–4) i ruta i.
export function readAloudClips(questionId: string, ordning: number[]): string[] {
  return [`wyr-fraga-${questionId}`, ...ordning.map(option => `wyr-svar-${questionId}-${option}`)]
}

// Spelar klippen i följd. `onStep` får klippets index i listan, `onEnd` får hur det slutade.
// Returnerar stop(), som avbryter direkt och inte spelar fler klipp.
export function playSequence(clips: string[], options: {
  create?: (src: string) => Clip
  onStep: (index: number) => void
  onEnd: (result: Result) => void
}): () => void {
  const create = options.create ?? (src => { const audio = new Audio(); audio.src = src; return audio as unknown as Clip })
  let current: Clip | null = null
  let finished = false
  function end(result: Result) {
    if (finished) return
    finished = true
    current = null
    options.onEnd(result)
  }
  function step(index: number) {
    if (finished) return
    if (index >= clips.length) return end('done')
    options.onStep(index)
    const audio = create(`/audio/${clips[index]}.mp3`)
    audio.volume = 0.4
    duckWhile(audio as Partial<EventTarget>)
    current = audio
    audio.onended = () => step(index + 1)
    // Tystad av ett annat klipp (#1132): uppläsningen slutar.
    audio.onpause = () => { if (current === audio && !audio.ended) end('stopped') }
    audio.play().catch(() => {
      if (current === audio) end('failed')
    })
  }
  step(0)
  return () => {
    if (finished) return
    current?.pause()
    end('stopped')
  }
}
