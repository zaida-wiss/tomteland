import { useEffect, useRef, useState, type RefObject } from 'react'
import { Vantevy } from './Vantevy'
import type { GameView } from '@tomteland/shared'
import { useCameraZoom } from './cameraZoom'
import { useCountdown } from './GissaTiden'
import './reaktionsfoto.css'
import { ReadAloud } from './ReadAloud'

type Reaction = NonNullable<GameView['reaction']>
type Photo = { seat: number, photo: string }
export type ZoomStage = ReturnType<typeof useCameraZoom>['stage']

// Fotot förminskas i telefonen innan något skickas.
const WIDTH = 480
const HEIGHT = 640
/** Så långt före slutet skickas det valda fotot av sig själv. Servern tar inte emot något efteråt. */
const SEND_BEFORE = 2000

function Countdown({ remaining, label }: { remaining: number, label: string }) {
  return <strong role="timer" className="countdown" aria-label={label}>{useCountdown(remaining)}</strong>
}

// TV:n: frasen, sedan ett foto i taget, 2 sekunder var. Vem som saknar foto står aldrig någonstans.
export function ReaktionTv({ reaction, names, fetchPhotos }: { reaction: Reaction, names?: string[], fetchPhotos: () => Promise<Photo[]> }) {
  const { stage, phrase, clip, remaining } = reaction
  const [photos, setPhotos] = useState<Photo[]>([])
  const [index, setIndex] = useState(0)
  useEffect(() => {
    if (stage !== 'showing') return
    let current = true
    fetchPhotos().then(list => { if (current) setPhotos(list) }).catch(() => { /* Utan svar visas bara frasen. */ })
    return () => { current = false; setPhotos([]); setIndex(0) }
  }, [stage])
  useEffect(() => {
    if (index >= photos.length - 1) return
    const timer = window.setTimeout(() => setIndex(index + 1), 2000)
    return () => window.clearTimeout(timer)
  }, [photos, index])
  const shown = photos[index]
  const name = shown && (names?.[shown.seat - 1] ?? 'Nisse ' + shown.seat)
  return (
    <div className="reaktion">
      {stage !== 'done' && <p className={'reaktion-fras' + (stage === 'showing' ? ' liten' : '')} data-testid="fras">{phrase}</p>}
      {stage !== 'done' && clip && <ReadAloud key={clip} clip={clip} shared />}
      {stage === 'countdown' && <Countdown remaining={remaining ?? 0} label="Nedräkning" />}
      {stage === 'photos' && <><p>Visa reaktionen. Ta en bild med mobilen.</p><Countdown remaining={remaining ?? 0} label="Sekunder kvar" /></>}
      {shown && (
        <figure key={shown.seat} className="reaktion-foto">
          <img src={shown.photo} alt={`${name}s reaktion`} />
          <figcaption>{name}</figcaption>
        </figure>
      )}
      {stage === 'done' && <p>Klart!</p>}
    </div>
  )
}

// #833: kamerabilden, eller den tagna bilden på samma plats. Zoomen finns bara medan kameran är igång.
export function Bildplats({ photo, video, preview, stage, zoom, zoomBy, onLoaded }: {
  photo?: string, video?: RefObject<HTMLVideoElement | null>, preview?: RefObject<HTMLCanvasElement | null>,
  stage: ZoomStage, zoom?: number, zoomBy?: (step: number) => void, onLoaded?: (film: HTMLVideoElement) => void
}) {
  return (
    <div className="reaktion-kamera" role="application" aria-label="Kameran. Nyp, rulla eller tryck plus och minus för att zooma." {...stage}>
      <video ref={video} autoPlay playsInline muted aria-hidden="true" onLoadedData={event => onLoaded?.(event.currentTarget)} />
      {photo
        ? <img className="reaktion-tagen" src={photo} alt="Din bild" />
        : <canvas ref={preview} width={WIDTH} height={HEIGHT} data-zoom={zoom?.toFixed(2)} />}
      {!photo && zoomBy && <>
        <button className="ut" aria-label="Zooma ut" title="Zooma ut" onClick={() => zoomBy(-.2)}>−</button>
        <button className="in" aria-label="Zooma in" title="Zooma in" onClick={() => zoomBy(.2)}>+</button>
      </>}
    </div>
  )
}

// #833: raden under kamerabilden. Trycker man på en miniatyr visas den stort, och den valda är den som skickas.
export function Bildrad({ photos, chosen, onPick }: { photos: string[], chosen: number, onPick: (index: number) => void }) {
  if (!photos.length) return null
  return (
    <div className="reaktion-bilder" role="group" aria-label="Dina bilder">
      {photos.map((photo, i) => (
        <button key={i} aria-pressed={i === chosen} aria-label={`Bild ${i + 1}`} onClick={() => onPick(i)}>
          <img src={photo} alt="" />
          {i === chosen && <span aria-hidden="true">✓</span>}
        </button>
      ))}
    </div>
  )
}

// Mobilen: kameran är framme och varje tagen bild blir en miniatyr. Den som visas stort skickas in.
export function ReaktionMobil({ reaction, send }: { reaction: Reaction, send: (photo: string) => Promise<boolean> }) {
  const { stage, remaining, me } = reaction
  const [camera, setCamera] = useState<MediaStream>()
  const [rolling, setRolling] = useState(false)
  const [photos, setPhotos] = useState<string[]>([])
  const [chosen, setChosen] = useState<number>()
  // Kamerabilden visas (true) eller den valda bilden visas stort (false).
  const [live, setLive] = useState(true)
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState('')
  const video = useRef<HTMLVideoElement>(null)
  const preview = useRef<HTMLCanvasElement>(null)
  const open = useRef(true)
  const zoom = useCameraZoom()
  const active = !!me && !me.sent && (stage === 'countdown' || stage === 'photos')
  const selected = chosen ?? photos.length - 1
  const big = !camera || !live ? photos[selected] : undefined
  const stillActive = useRef(active)
  stillActive.current = active

  useEffect(() => {
    open.current = true
    return () => { open.current = false }
  }, [])
  useEffect(() => {
    if (!camera) return
    if (video.current) video.current.srcObject = camera
    return () => camera.getTracks().forEach(track => track.stop())
  }, [camera])
  // Tiden är slut eller bilderna är inne: kameran stängs och allt som inte skickats tas bort.
  useEffect(() => {
    if (active) return
    setCamera(undefined)
    setPhotos([])
    setChosen(undefined)
    setLive(true)
  }, [active])
  useEffect(() => {
    if (stage !== 'photos' || !photos.length || sending) return
    const timer = window.setTimeout(() => void choose(), Math.max(0, (remaining ?? 0) - SEND_BEFORE))
    return () => window.clearTimeout(timer)
  }, [stage, remaining, photos, chosen, sending])

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
      if (!open.current) return stream.getTracks().forEach(track => track.stop())
      setProblem('')
      setRolling(false)
      setLive(true)
      setCamera(stream)
    } catch {
      setProblem('Kameran gick inte att öppna. Titta på TV:n.')
    }
  }

  // Förhandsvisningen och bilden ritas på samma sätt: spegelvänt, med samma zoom och utsnitt.
  function draw(canvas: HTMLCanvasElement) {
    const film = video.current
    if (!film?.videoWidth) return false
    const ctx = canvas.getContext('2d')!
    const scale = Math.min(WIDTH / film.videoWidth, HEIGHT / film.videoHeight) * zoom.zoom
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, WIDTH, HEIGHT)
    ctx.translate(WIDTH / 2, HEIGHT / 2)
    ctx.scale(-1, 1)
    ctx.drawImage(film, -film.videoWidth * scale / 2, -film.videoHeight * scale / 2, film.videoWidth * scale, film.videoHeight * scale)
    return true
  }
  useEffect(() => {
    if (!camera) return
    let frame = 0
    const paint = () => {
      if (preview.current) draw(preview.current)
      frame = requestAnimationFrame(paint)
    }
    paint()
    return () => cancelAnimationFrame(frame)
  }, [camera, zoom.zoom])

  // Omtag: den nya bilden läggs till i raden och blir den valda.
  function shoot() {
    const canvas = document.createElement('canvas')
    canvas.width = WIDTH
    canvas.height = HEIGHT
    if (!draw(canvas)) return
    setPhotos([...photos, canvas.toDataURL('image/jpeg', 0.7)])
    setChosen(undefined)
    setLive(false)
  }

  function pick(index: number) {
    setChosen(index)
    setLive(false)
  }

  async function choose() {
    const photo = photos[selected]
    if (!photo || sending) return
    setSending(true)
    setPhotos([])
    setChosen(undefined)
    setCamera(undefined)
    const ok = await send(photo)
    if (!open.current) return
    setSending(false)
    // Efter tidens slut behålls ingen bild, inte ens en som inte kom fram.
    if (!ok && stillActive.current) {
      setProblem('Bilden kom inte fram.')
      setPhotos([photo])
    }
  }

  if (!me) return <div className="reaktion"><p role="status">Titta på TV:n.</p></div>
  if (me.sent) return <div className="reaktion">{stage === 'countdown' || stage === 'photos'
    ? <Vantevy skickat="Din bild är skickad" />
    : <p role="status"><span aria-hidden="true">✓</span> Din bild är skickad. Titta på TV:n.</p>}</div>
  if (!active) return <div className="reaktion"><p role="status">Titta på TV:n.</p></div>
  return (
    <div className="reaktion">
      <p><Countdown remaining={remaining ?? 0} label={stage === 'countdown' ? 'Nedräkning' : 'Sekunder kvar'} /> {stage === 'countdown' ? 'Gör dig redo' : 'Visa reaktionen'}</p>
      {camera || photos.length > 0 ? (
        <Bildplats photo={big} video={video} preview={preview} stage={zoom.stage} zoom={zoom.zoom} zoomBy={zoom.zoomBy}
          onLoaded={film => {
            const shape = (film.videoWidth / film.videoHeight) / (WIDTH / HEIGHT)
            zoom.fill(Math.max(shape, 1 / shape))
            setRolling(true)
          }} />
      ) : !sending && <button className="nasta" onClick={startCamera}>📷 Starta kameran</button>}
      <Bildrad photos={photos} chosen={selected} onPick={pick} />
      {(camera || photos.length > 0) && (
        <div className="reaktion-val">
          {camera && live && <button className={photos.length ? undefined : 'nasta'} disabled={!rolling || stage !== 'photos'} onClick={shoot}>📸 Ta bilden</button>}
          {camera && !live && <button disabled={stage !== 'photos'} onClick={() => setLive(true)}>↺ Ta om bilden</button>}
          {photos.length > 0 && <button className="nasta" onClick={() => void choose()}><span aria-hidden="true">✔ </span>Skicka</button>}
        </div>
      )}
      {sending && <p role="status">Skickar …</p>}
      {problem && <p role="alert">{problem}</p>}
    </div>
  )
}
