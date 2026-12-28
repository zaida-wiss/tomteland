import { useEffect, useRef, useState } from 'react'

// Kameran läses i liten upplösning, i mobilen. Ingen bild sparas eller skickas.
const WIDTH = 64
const EVERY = 50
/** Så låg medelljusstyrka, 0–255, räknas som för mörkt. */
const DARK = 60

// Så utzoomad som kameran kan, där webbläsaren stödjer det. Annars används den som den är.
async function widest(track?: MediaStreamTrack) {
  const { zoom } = (track?.getCapabilities?.() ?? {}) as { zoom?: { min: number } }
  if (zoom) await track!.applyConstraints({ advanced: [{ zoom: zoom.min } as MediaTrackConstraintSet] }).catch(() => {})
}

/** `onImage` får varje bildruta i liten upplösning. */
export function useCamera(onImage: (pixels: Uint8Array, width: number, height: number, time: number) => void) {
  const video = useRef<HTMLVideoElement>(null)
  // Bildens bredd genom höjd, så att strecken ligger där mätningen räknar.
  const [ratio, setRatio] = useState(3 / 4)
  const [dark, setDark] = useState(false)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const image = useRef(onImage)
  image.current = onImage

  useEffect(() => {
    let stopped = false
    let stream: MediaStream | undefined
    let timer: number | undefined
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d', { willReadFrequently: true })
    setError(false)

    function sample() {
      const source = video.current
      if (!source?.videoWidth || !context) return
      const height = Math.round(WIDTH * source.videoHeight / source.videoWidth)
      if (canvas.width !== WIDTH || canvas.height !== height) {
        canvas.width = WIDTH
        canvas.height = height
      }
      context.drawImage(source, 0, 0, WIDTH, height)
      const { data } = context.getImageData(0, 0, WIDTH, height)
      const colors = new Uint8Array(WIDTH * height * 3)
      let sum = 0
      for (let i = 0; i < colors.length; i++) sum += colors[i] = data[Math.floor(i / 3) * 4 + i % 3]!
      setDark(sum / colors.length < DARK)
      setRatio(source.videoWidth / source.videoHeight)
      image.current(colors, WIDTH, height, performance.now())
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

  return { video, ratio, dark, error, again: () => setAttempt(n => n + 1) }
}
