import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useCameraZoom } from './cameraZoom'
import { ElfPortrait } from './ElfPortrait'
import { faceOval, holeFor, photoFrame, viewBoxFor } from './elfHole'
import { gesture, start, wheel, zoomed, type Point, type Transform } from './photoGesture'

const width = 240

// Fotorutans mått i pixlar (3:4). Förhandsvisningen och bilden ritas på samma sätt.
const view = { width: 720, height: 960 }

// Skalan där kamerabilden fyller rutan.
const cover = (film: HTMLVideoElement) => Math.max(view.width / film.videoWidth, view.height / film.videoHeight)
// Zoom 1 är hela kamerabilden inskriven i den ovala rutan, så att inget hamnar utanför ovalen.
// Zoomen går högst till 3, så en extremt avlång kamerabild börjar närmare för att kunna fylla rutan.
const unit = (film: HTMLVideoElement) => Math.max(cover(film) / 3, 1 / Math.hypot(film.videoWidth / view.width, film.videoHeight / view.height))

// Spegelvänd, så att bilden blir som man ser sig. Sidorna utanför rutan följer med i en bredare bild.
function draw(canvas: HTMLCanvasElement, film: HTMLVideoElement, zoom: number) {
  if (!film.videoWidth) return false
  const ctx = canvas.getContext('2d')!
  const scale = unit(film) * zoom
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.fillStyle = '#f7b981'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.translate(canvas.width / 2, canvas.height / 2)
  ctx.scale(-1, 1)
  ctx.drawImage(film, -film.videoWidth * scale / 2, -film.videoHeight * scale / 2, film.videoWidth * scale, film.videoHeight * scale)
  return true
}

// Kameran är enda vägen till en egen bild -> flytta, zooma och vrid direkt på nissens ansikte.
export function PhotoEditor({ id, face, photo, save, cancel, first, capture, raw }: {
  id: string, face?: 'smile', photo?: string, save: (photo: string) => void, cancel: () => void, first?: boolean
  /** Bara ta bilden: ansiktet placeras senare, när nissen är vald (#899). */
  capture?: boolean
  /** Bilden som redan är tagen och nu ska placeras. */
  raw?: string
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
  const viewfinder = useRef<HTMLCanvasElement>(null)
  const cameraZoom = useCameraZoom()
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

  // Första steget efter QR-koden: kameran öppnas direkt. Är bilden redan tagen placeras den.
  useEffect(() => { if (raw) load(raw); else if (first) void startCamera() }, [])

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
      if (!open.current) return stream.getTracks().forEach(track => track.stop())
      setProblem('')
      setRolling(false)
      setCamera(stream)
    } catch {
      setProblem('Kameran gick inte att öppna. Du kan fortsätta utan egen bild.')
    }
  }

  useEffect(() => {
    if (!camera) return
    let next = 0
    const paint = () => {
      if (viewfinder.current && video.current) draw(viewfinder.current, video.current, cameraZoom.zoom)
      next = requestAnimationFrame(paint)
    }
    paint()
    return () => cancelAnimationFrame(next)
  }, [camera, cameraZoom.zoom])

  function shoot() {
    const film = video.current
    if (!film) return
    const canvas = document.createElement('canvas')
    // Ovalens hela höjd ska rymmas i ansiktshålet, även när hålet är brett.
    canvas.width = Math.max(view.width, Math.ceil(view.height * frame.width / frame.height))
    canvas.height = view.height
    if (!draw(canvas, film, cameraZoom.zoom)) return
    if (capture) save(canvas.toDataURL('image/jpeg', 0.9))
    else load(canvas.toDataURL('image/jpeg', 0.9))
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
        </div>
      )}
      {camera && (
        <>
          <p>Passa in huvudet i ovalen.</p>
          <div className="photo-viewfinder" role="application" aria-label="Kameran. Nyp, rulla eller tryck plus och minus för att zooma." {...cameraZoom.stage}>
            <video ref={video} autoPlay playsInline muted aria-hidden="true"
              onLoadedData={event => {
                // Förvalet är att kamerabilden fyller rutan.
                const film = event.currentTarget
                cameraZoom.fill(cover(film) / unit(film))
                setRolling(true)
              }} />
            <canvas ref={viewfinder} className="photo-camera" style={{ aspectRatio: `${faceOval.width} / ${faceOval.height}` }} width={view.width} height={view.height} data-zoom={cameraZoom.zoom.toFixed(2)} />
            <button className="ut" aria-label="Zooma ut" title="Zooma ut" onClick={() => cameraZoom.zoomBy(-.2)}>−</button>
            <button className="in" aria-label="Zooma in" title="Zooma in" onClick={() => cameraZoom.zoomBy(.2)}>+</button>
          </div>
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
        {/* Tills en ny bild är tagen syns den nuvarande, aldrig exempelansiktet (#709). */}
        <ElfPortrait id={id} face={face} photo={preview ?? photo} />
      </div>
      {source && !camera && (
        <>
          <p>Dra och nyp. Vrid med två fingrar, eller Skift + rulla.</p>
          <div className="photo-choices">
            <button className="nasta" onClick={() => { if (preview) save(preview) }}>✔ Använd</button>
            <button onClick={startCamera} aria-label="Ta nytt foto">📷</button>
          </div>
        </>
      )}
      {problem && <p role="alert">{problem}</p>}
      {!first && <button aria-label="Avbryt" onClick={cancel}>✕</button>}
      {first && !camera && <button className="skip" aria-label="Hoppa över" title="Hoppa över" onClick={cancel} />}
    </div>
  )
}
