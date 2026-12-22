import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { ElfPortrait } from './ElfPortrait'
import { holeFor, photoFrame, viewBoxFor } from './elfHole'
import { gesture, start, zoomed, type Point, type Transform } from './photoGesture'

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
  const [{ zoom, turn, shift }, setTransform] = useState<Transform>(start)
  const fingers = useRef(new Map<number, Point>())

  function choose(file?: File) {
    if (!file) return
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(url)
      setSource(image)
      setTransform(start)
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

  // Tangentbordet gör samma sak som fingrarna: pilar flyttar, plus och minus zoomar, R vrider.
  function key(event: KeyboardEvent) {
    const step: Record<string, (now: Transform) => Transform> = {
      ArrowLeft: now => ({ ...now, shift: { ...now.shift, x: now.shift.x - 8 } }),
      ArrowRight: now => ({ ...now, shift: { ...now.shift, x: now.shift.x + 8 } }),
      ArrowUp: now => ({ ...now, shift: { ...now.shift, y: now.shift.y - 8 } }),
      ArrowDown: now => ({ ...now, shift: { ...now.shift, y: now.shift.y + 8 } }),
      '+': now => ({ ...now, zoom: zoomed(now.zoom + .1) }),
      '-': now => ({ ...now, zoom: zoomed(now.zoom - .1) }),
      r: now => ({ ...now, turn: now.turn + 5 }),
      R: now => ({ ...now, turn: now.turn - 5 })
    }
    const change = step[event.key]
    if (!source || !change) return
    event.preventDefault()
    setTransform(change)
  }
  const lift = (event: PointerEvent) => { fingers.current.delete(event.pointerId) }

  useEffect(() => { setPreview(render()) }, [source, zoom, turn, shift])

  return (
    <div className="photo-editor" role="dialog" aria-label="Egen bild">
      {!source && (
        <label className="button">
          🖼 Välj bild
          <input type="file" accept="image/*" aria-label="Välj bild" onChange={event => choose(event.target.files?.[0])} hidden />
        </label>
      )}
      <div className="photo-stage" role={source ? 'application' : undefined} tabIndex={source ? 0 : undefined}
        aria-label={source ? 'Flytta, zooma och vrid bilden med fingrarna eller tangentbordet (pilar, plus, minus, R)' : undefined}
        onKeyDown={key}
        onPointerDown={event => {
          if (!source || fingers.current.size === 2) return
          fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={event => {
          if (!fingers.current.has(event.pointerId)) return
          const k = width / (event.currentTarget.getBoundingClientRect().width * faceShare)
          const before = [...fingers.current.values()]
          fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
          const after = [...fingers.current.values()]
          setTransform(now => gesture(now, before, after, k))
        }}
        onPointerUp={lift} onPointerCancel={lift} onLostPointerCapture={lift}>
        <ElfPortrait id={id} face={face} photo={preview} />
      </div>
      {source && (
        <>
          <p>Dra, nyp och vrid bilden med fingrarna.</p>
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
