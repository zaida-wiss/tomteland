import { useEffect, useRef, useState } from 'react'
import { createDetector, type Move, type Phase } from './motion'

// Kameran läses i liten upplösning, i mobilen. Ingen bild sparas eller skickas.
const WIDTH = 48
const EVERY = 66
/** Så länge en igenkänd rörelse lyser. */
const LIT = 700

export function useMotion(onMove: (move: Move) => void) {
  const video = useRef<HTMLVideoElement>(null)
  const [phase, setPhase] = useState<Phase>('empty')
  const [error, setError] = useState(false)
  const [lit, setLit] = useState<Partial<Record<Move, number>>>({})
  const [counts, setCounts] = useState<Partial<Record<Move, number>>>({})
  const [attempt, setAttempt] = useState(0)
  const move = useRef(onMove)
  move.current = onMove

  useEffect(() => {
    let stopped = false
    let stream: MediaStream | undefined
    let timer: number | undefined
    let detector: ReturnType<typeof createDetector> | undefined
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d', { willReadFrequently: true })
    setPhase('empty')
    setError(false)

    function sample() {
      const source = video.current
      if (!source?.videoWidth || !context) return
      const height = Math.round(WIDTH * source.videoHeight / source.videoWidth)
      if (!detector || canvas.height !== height) {
        canvas.width = WIDTH
        canvas.height = height
        detector = createDetector(WIDTH, height)
      }
      context.drawImage(source, 0, 0, WIDTH, height)
      const { data } = context.getImageData(0, 0, WIDTH, height)
      const gray = new Uint8Array(WIDTH * height)
      for (let i = 0; i < gray.length; i++) gray[i] = (data[i * 4]! * 299 + data[i * 4 + 1]! * 587 + data[i * 4 + 2]! * 114) / 1000
      const time = performance.now()
      const found = detector.update(gray, time)
      setPhase(found.phase)
      for (const next of found.moves) {
        move.current(next)
        setLit(now => ({ ...now, [next]: time }))
        setCounts(now => ({ ...now, [next]: (now[next] ?? 0) + 1 }))
        window.setTimeout(() => setLit(now => now[next] === time ? { ...now, [next]: undefined } : now), LIT)
      }
    }

    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
        if (stopped || !video.current) return stream.getTracks().forEach(track => track.stop())
        video.current.srcObject = stream
        await video.current.play()
        if (!stopped) timer = window.setInterval(sample, EVERY)
      } catch {
        if (!stopped) setError(true)
      }
    }
    void start()
    return () => {
      stopped = true
      window.clearInterval(timer)
      stream?.getTracks().forEach(track => track.stop())
    }
  }, [attempt])

  return { video, phase, error, lit, counts, again: () => setAttempt(n => n + 1) }
}
