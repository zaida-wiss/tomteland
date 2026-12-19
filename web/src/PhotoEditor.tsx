import { useEffect, useRef, useState } from 'react'
import { ElfPortrait } from './ElfPortrait'
import { holeFor, photoFrame, viewBoxFor } from './elfHole'

const width = 240

// Välj bild (på mobilen kan man också ta den med kameran) -> flytta, zooma och vrid direkt på nissens ansikte.
export function PhotoEditor({ id, face, save, cancel }: {
  id: string, face?: 'smile', save: (photo: string) => void, cancel: () => void
}) {
  const frame = photoFrame(holeFor(id))
  // Bilden renderas i hålets proportioner och klipps till hålet när nissen visas.
  const height = Math.round(width * frame.height / frame.width)
  const faceShare = frame.width / viewBoxFor(id, 'face').width
  const [source, setSource] = useState<HTMLImageElement>()
  const [preview, setPreview] = useState<string>()
  const [problem, setProblem] = useState('')
  const [zoom, setZoom] = useState(1)
  const [turn, setTurn] = useState(0)
  const [shift, setShift] = useState({ x: 0, y: 0 })
  const drag = useRef<{ x: number, y: number } | undefined>(undefined)

  function choose(file?: File) {
    if (!file) return
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(url)
      setSource(image)
      setZoom(1)
      setTurn(0)
      setShift({ x: 0, y: 0 })
      setProblem('')
    }
    image.onerror = () => { URL.revokeObjectURL(url); setProblem('Bilden gick inte att läsa.') }
    image.src = url
  }

  function render() {
    if (!source) return
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#f7b981'
    ctx.fillRect(0, 0, width, height)
    const scale = Math.max(width / source.naturalWidth, height / source.naturalHeight) * zoom
    ctx.translate(width / 2 + shift.x, height / 2 + shift.y)
    ctx.rotate(turn * Math.PI / 180)
    ctx.drawImage(source, -source.naturalWidth * scale / 2, -source.naturalHeight * scale / 2,
      source.naturalWidth * scale, source.naturalHeight * scale)
    return canvas.toDataURL('image/jpeg', 0.8)
  }

  useEffect(() => { setPreview(render()) }, [source, zoom, turn, shift])

  return (
    <div className="photo-editor" role="dialog" aria-label="Egen bild">
      {!source && (
        <label className="button">
          🖼 Välj bild
          <input type="file" accept="image/*" aria-label="Välj bild" onChange={event => choose(event.target.files?.[0])} hidden />
        </label>
      )}
      <div className="photo-stage" aria-label={source ? 'Flytta bilden på nissens ansikte' : undefined}
        onPointerDown={event => { if (source) { drag.current = { x: event.clientX, y: event.clientY }; event.currentTarget.setPointerCapture(event.pointerId) } }}
        onPointerMove={event => {
          if (!drag.current) return
          const k = width / (event.currentTarget.getBoundingClientRect().width * faceShare)
          const dx = (event.clientX - drag.current.x) * k
          const dy = (event.clientY - drag.current.y) * k
          drag.current = { x: event.clientX, y: event.clientY }
          setShift(s => ({ x: s.x + dx, y: s.y + dy }))
        }}
        onPointerUp={() => { drag.current = undefined }}>
        <ElfPortrait id={id} face={face} photo={preview} />
      </div>
      {source && (
        <>
          <label>Zooma
            <input type="range" min="1" max="3" step="0.05" value={zoom} aria-label="Zooma"
              onChange={event => setZoom(Number(event.target.value))} />
          </label>
          <label>Vrid
            <input type="range" min="-180" max="180" step="1" value={turn} aria-label="Vrid"
              onChange={event => setTurn(Number(event.target.value))} />
          </label>
          <div className="photo-choices">
            <button onClick={() => { if (preview) save(preview) }}>✔ Använd</button>
            <label className="button">
              🖼 Byt bild
              <input type="file" accept="image/*" aria-label="Välj ny bild" onChange={event => choose(event.target.files?.[0])} hidden />
            </label>
          </div>
        </>
      )}
      {problem && <p role="alert">{problem}</p>}
      <button aria-label="Avbryt" onClick={cancel}>✕</button>
    </div>
  )
}
