import { useEffect, useRef, useState } from 'react'

const width = 240
const height = 216

// Kamera eller filval -> flytta och zooma i en oval -> liten jpeg. Bilden skickas bara till spelets server.
export function PhotoEditor({ save, cancel }: { save: (photo: string) => void, cancel: () => void }) {
  const [source, setSource] = useState<HTMLCanvasElement | HTMLImageElement>()
  const [camera, setCamera] = useState(false)
  const [problem, setProblem] = useState('')
  const [zoom, setZoom] = useState(1)
  const [shift, setShift] = useState({ x: 0, y: 0 })
  const video = useRef<HTMLVideoElement>(null)
  const stream = useRef<MediaStream | undefined>(undefined)
  const canvas = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ x: number, y: number } | undefined>(undefined)

  const stopCamera = () => {
    stream.current?.getTracks().forEach(track => track.stop())
    stream.current = undefined
    setCamera(false)
  }
  useEffect(() => stopCamera, [])

  async function openCamera() {
    setProblem('')
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      setCamera(true)
      setTimeout(() => {
        if (video.current && stream.current) { video.current.srcObject = stream.current; void video.current.play() }
      })
    } catch {
      setProblem('Kameran gick inte att använda. Välj en bild i stället.')
    }
  }

  function snapshot() {
    const v = video.current
    if (!v?.videoWidth) return
    const shot = document.createElement('canvas')
    shot.width = v.videoWidth
    shot.height = v.videoHeight
    shot.getContext('2d')!.drawImage(v, 0, 0)
    stopCamera()
    start(shot)
  }

  function choose(file?: File) {
    if (!file) return
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => { URL.revokeObjectURL(url); start(image) }
    image.onerror = () => { URL.revokeObjectURL(url); setProblem('Bilden gick inte att läsa.') }
    image.src = url
  }

  function start(next: HTMLCanvasElement | HTMLImageElement) {
    setSource(next)
    setZoom(1)
    setShift({ x: 0, y: 0 })
  }

  function paint(target: HTMLCanvasElement) {
    if (!source) return
    const w = source instanceof HTMLImageElement ? source.naturalWidth : source.width
    const h = source instanceof HTMLImageElement ? source.naturalHeight : source.height
    const scale = Math.max(width / w, height / h) * zoom
    const ctx = target.getContext('2d')!
    ctx.fillStyle = '#f7b981'
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(source, (width - w * scale) / 2 + shift.x, (height - h * scale) / 2 + shift.y, w * scale, h * scale)
  }
  useEffect(() => { if (canvas.current) paint(canvas.current) })

  return (
    <div className="photo-editor" role="dialog" aria-label="Egen bild">
      {camera && (
        <>
          <video ref={video} playsInline muted aria-label="Kameran" />
          <button onClick={snapshot}>📸 Ta bilden</button>
        </>
      )}
      {!camera && !source && (
        <div className="photo-choices">
          <button onClick={openCamera}>📷 Kamera</button>
          <label className="button">
            🖼 Välj bild
            <input type="file" accept="image/*" aria-label="Välj bild" onChange={event => choose(event.target.files?.[0])} hidden />
          </label>
        </div>
      )}
      {source && (
        <>
          <canvas ref={canvas} width={width} height={height} className="photo-canvas" aria-label="Flytta bilden så att ansiktet syns"
            onPointerDown={event => { drag.current = { x: event.clientX, y: event.clientY }; event.currentTarget.setPointerCapture(event.pointerId) }}
            onPointerMove={event => {
              if (!drag.current) return
              const dx = event.clientX - drag.current.x
              const dy = event.clientY - drag.current.y
              drag.current = { x: event.clientX, y: event.clientY }
              setShift(s => ({ x: s.x + dx, y: s.y + dy }))
            }}
            onPointerUp={() => { drag.current = undefined }} />
          <input type="range" min="1" max="3" step="0.05" value={zoom} aria-label="Zooma"
            onChange={event => setZoom(Number(event.target.value))} />
          <button onClick={() => {
            const out = document.createElement('canvas')
            out.width = width
            out.height = height
            paint(out)
            save(out.toDataURL('image/jpeg', 0.8))
          }}>✔ Använd</button>
        </>
      )}
      {problem && <p role="alert">{problem}</p>}
      <button onClick={() => { stopCamera(); cancel() }}>✕</button>
    </div>
  )
}
