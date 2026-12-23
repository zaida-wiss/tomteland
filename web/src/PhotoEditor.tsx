import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { ElfPortrait } from './ElfPortrait'
import { holeFor, photoFrame, viewBoxFor } from './elfHole'
import { gesture, start, wheel, zoomed, type Point, type Transform } from './photoGesture'

const width = 240

// Välj bild (på mobilen kan man också ta den med kameran) -> flytta, zooma och vrid direkt på nissens ansikte.
export function PhotoEditor({ id, face, save, cancel, first }: {
  id: string, face?: 'smile', save: (photo: string) => void, cancel: () => void, first?: boolean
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
  const stage = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [camera, setCamera] = useState<MediaStream>()
  const open = useRef(true)
  const [rolling, setRolling] = useState(false)

  // Kameran stängs när bilden är tagen och när redigeraren försvinner.
  useEffect(() => {
    if (!camera) return
    if (video.current) video.current.srcObject = camera
    return () => camera.getTracks().forEach(track => track.stop())
  }, [camera])
  useEffect(() => {
    open.current = true
    return () => { open.current = false }
  }, [])

  // Första steget efter QR-koden: kameran öppnas direkt.
  useEffect(() => { if (first) void startCamera() }, [])

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
      if (!open.current) return stream.getTracks().forEach(track => track.stop())
      setProblem('')
      setRolling(false)
      setCamera(stream)
    } catch {
      setProblem('Kameran gick inte att öppna. Välj en bild i stället.')
    }
  }

  // Spegelvänd, så att bilden blir som förhandsvisningen.
  function shoot() {
    const film = video.current
    if (!film?.videoWidth) return
    const canvas = document.createElement('canvas')
    // Ovalens hela höjd ska rymmas i ansiktshålet, även när kameran är stående och hålet brett.
    canvas.width = Math.max(film.videoWidth, Math.ceil(film.videoHeight * frame.width / frame.height))
    canvas.height = film.videoHeight
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#f7b981'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.scale(-1, 1)
    ctx.drawImage(film, -(canvas.width + film.videoWidth) / 2, 0)
    load(canvas.toDataURL('image/jpeg', 0.9))
    setCamera(undefined)
  }

  // Egen lyssnare: React kan inte hindra sidan från att rulla. Safari skickar vridning som egna gest-händelser.
  useEffect(() => {
    const element = stage.current
    if (!element || !source) return
    let last = { rotation: 0, scale: 1 }
    const roll = (event: WheelEvent) => {
      event.preventDefault()
      setTransform(now => wheel(now, event))
    }
    const pinch = (event: Event) => {
      event.preventDefault()
      const { rotation, scale } = event as Event & { rotation: number, scale: number }
      const before = last
      last = { rotation, scale }
      // På pekskärm sköter fingrarna detta redan.
      if (event.type === 'gesturestart' || fingers.current.size) return
      setTransform(now => ({ ...now, turn: now.turn + rotation - before.rotation, zoom: zoomed(now.zoom * scale / before.scale) }))
    }
    const begin = (event: Event) => { last = { rotation: 0, scale: 1 }; pinch(event) }
    element.addEventListener('wheel', roll, { passive: false })
    element.addEventListener('gesturestart', begin)
    element.addEventListener('gesturechange', pinch)
    return () => {
      element.removeEventListener('wheel', roll)
      element.removeEventListener('gesturestart', begin)
      element.removeEventListener('gesturechange', pinch)
    }
  }, [source])

  function choose(file?: File) {
    if (!file) return
    load(URL.createObjectURL(file))
  }

  function load(url: string) {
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
    <div className={'photo-editor' + (first ? ' join-step' : '')} role="dialog" aria-label="Egen bild">
      {!source && !camera && (
        <div className="photo-choices">
          <button className="nasta" onClick={startCamera}>📷 Ta foto</button>
          <label className="button">
            🖼 Välj bild
            <input type="file" accept="image/*" aria-label="Välj bild" onChange={event => choose(event.target.files?.[0])} hidden />
          </label>
        </div>
      )}
      {camera && (
        <>
          <p>Passa in huvudet i ovalen.</p>
          <video ref={video} className="photo-camera" autoPlay playsInline muted aria-label="Kameran" onLoadedData={() => setRolling(true)} />
          <div className="shoot-row">
            <button className="nasta" disabled={!rolling} onClick={shoot}>📸 Ta bilden</button>
            {first && <button className="skip" aria-label="Hoppa över" title="Hoppa över" onClick={cancel} />}
          </div>
        </>
      )}
      <div ref={stage} hidden={!!camera} className="photo-stage" role={source ? 'application' : undefined} tabIndex={source ? 0 : undefined}
        aria-label={source ? 'Flytta, zooma och vrid bilden med fingrarna eller tangentbordet (pilar, plus, minus, R). Med mus: rulla zoomar, Skift och rulla vrider.' : undefined}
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
      {source && !camera && (
        <>
          <p>Dra och nyp. Vrid med två fingrar, eller Skift + rulla.</p>
          <div className="photo-choices">
            <button className="nasta" onClick={() => { if (preview) save(preview) }}>✔ Använd</button>
            <button onClick={startCamera} aria-label="Ta nytt foto">📷</button>
            <label className="button">
              🖼 Byt bild
              <input type="file" accept="image/*" aria-label="Välj ny bild" onChange={event => choose(event.target.files?.[0])} hidden />
            </label>
          </div>
        </>
      )}
      {problem && <p role="alert">{problem}</p>}
      {!first && <button aria-label="Avbryt" onClick={cancel}>✕</button>}
      {first && !camera && <button className="skip" aria-label="Hoppa över" title="Hoppa över" onClick={cancel} />}
    </div>
  )
}
