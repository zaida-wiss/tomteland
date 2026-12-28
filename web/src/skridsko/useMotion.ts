import { useEffect, useRef, useState } from 'react'
import { createDetector, type Hint, type Light, type Lines, type Mode, type Move, type Phase } from './motion'

// Kameran läses i liten upplösning, i mobilen. Ingen bild sparas eller skickas.
const WIDTH = 64
const EVERY = 50
/** Så länge en igenkänd rörelse lyser. */
const LIT = 700

// Så utzoomad som kameran kan, där webbläsaren stödjer det. Annars används den som den är.
async function widest(track?: MediaStreamTrack) {
  const { zoom } = (track?.getCapabilities?.() ?? {}) as { zoom?: { min: number } }
  if (zoom) await track!.applyConstraints({ advanced: [{ zoom: zoom.min } as MediaTrackConstraintSet] }).catch(() => {})
}

type Found = ReturnType<ReturnType<typeof createDetector>['update']>

/** `onFrame` får varje tolkad bild, för den som vill läsa mer än rörelserna (#1107). */
export function useMotion(onMove: (move: Move) => void, onFrame?: (found: Found, time: number) => void,
  onImage?: (pixels: Uint8Array, width: number, height: number, time: number) => void) {
  const video = useRef<HTMLVideoElement>(null)
  // Finns bara i provläget: siluetten och kroppens ruta ritas ovanpå kamerabilden.
  const overlay = useRef<HTMLCanvasElement>(null)
  const [hint, setHint] = useState<Hint>()
  const [mode, setMode] = useState<Mode>()
  const [seen, setSeen] = useState(false)
  const [light, setLight] = useState<Light>()
  const [lines, setLines] = useState<Lines>()
  // Bildens bredd genom höjd, så att rutan och guiden följer kameran.
  const [ratio, setRatio] = useState(3 / 4)
  const [phase, setPhase] = useState<Phase>('empty')
  const [error, setError] = useState(false)
  const [lit, setLit] = useState<Partial<Record<Move, number>>>({})
  const [counts, setCounts] = useState<Partial<Record<Move, number>>>({})
  const [attempt, setAttempt] = useState(0)
  const move = useRef(onMove)
  move.current = onMove
  const read = useRef(onFrame)
  read.current = onFrame
  const image = useRef(onImage)
  image.current = onImage

  useEffect(() => {
    let stopped = false
    let stream: MediaStream | undefined
    let timer: number | undefined
    let detector: ReturnType<typeof createDetector> | undefined
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d', { willReadFrequently: true })
    setPhase('empty')
    setHint(undefined)
    setMode(undefined)
    setSeen(false)
    setLight(undefined)
    setLines(undefined)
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
      const colors = new Uint8Array(WIDTH * height * 3)
      for (let i = 0; i < colors.length; i++) colors[i] = data[Math.floor(i / 3) * 4 + i % 3]!
      const time = performance.now()
      image.current?.(colors, WIDTH, height, time)
      const found = detector.update(colors, time)
      setPhase(found.phase)
      setHint(found.hint)
      setMode(found.mode)
      setSeen(!!found.body)
      setLight(found.light)
      setLines(found.lines)
      setRatio(source.videoWidth / source.videoHeight)
      draw(found, height)
      read.current?.(found, time)
      for (const next of found.moves) {
        move.current(next)
        setLit(now => ({ ...now, [next]: time }))
        setCounts(now => ({ ...now, [next]: (now[next] ?? 0) + 1 }))
        window.setTimeout(() => setLit(now => now[next] === time ? { ...now, [next]: undefined } : now), LIT)
      }
    }

    function draw({ mask, body, phase }: ReturnType<NonNullable<typeof detector>['update']>, height: number) {
      const target = overlay.current
      const paint = target?.getContext('2d')
      if (!target || !paint) return
      // Fyra gånger större, så att rutans kant blir tunn.
      target.width = WIDTH * 4
      target.height = height * 4
      paint.fillStyle = 'rgb(255 213 74 / .5)'
      mask?.forEach((on, i) => { if (on) paint.fillRect(i % WIDTH * 4, Math.floor(i / WIDTH) * 4, 4, 4) })
      if (!body) return
      // Heldragen när kroppen godtas, streckad annars. Aldrig bara färgen.
      paint.setLineDash(phase === 'ready' ? [] : [8, 6])
      for (const [color, line] of [['#0d203e', 6], ['#fff', 3]] as const) {
        paint.strokeStyle = color
        paint.lineWidth = line
        paint.strokeRect(body.left * 4, body.top * 4, (body.right - body.left + 1) * 4, (body.bottom - body.top + 1) * 4)
      }
    }

    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
        if (stopped || !video.current) return stream.getTracks().forEach(track => track.stop())
        await widest(stream.getVideoTracks()[0])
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

  return { video, overlay, phase, hint, mode, seen, light, lines, ratio, error, lit, counts, again: () => setAttempt(n => n + 1) }
}
