import { useEffect, useRef, useState } from 'react'
import type { GameView } from '@tomteland/shared'
import { useCameraZoom } from './cameraZoom'
import { useCountdown } from './GissaTiden'
import './reaktionsfoto.css'

type Reaction = NonNullable<GameView['reaction']>
type Photo = { seat: number, photo: string }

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
  const { stage, phrase, remaining } = reaction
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
      {stage === 'countdown' && <Countdown remaining={remaining ?? 0} label="Nedräkning" />}
      {stage === 'photos' && <><p>Visa reaktionen. Ta en bild med mobilen.</p><Countdown remaining={remaining ?? 0} label="Sekunder kvar" /></>}
      {stage === 'voting' && <><p>Rösta på mobilen.</p><Countdown remaining={remaining ?? 0} label="Sekunder kvar att rösta" /></>}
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

// Röstlistan på mobilen: bara namn, aldrig foton. Man kan inte rösta på sig själv, och bara en röst gäller.
function Ballot({ reaction, names, vote }: { reaction: Reaction, names?: string[], vote: (seat: number) => void }) {
  const [picked, setPicked] = useState(false)
  const voted = picked || !!reaction.me?.voted
  if (voted) return <div className="reaktion"><p role="status"><span aria-hidden="true">✓</span> Din röst är skickad. Titta på TV:n.</p></div>
  return (
    <div className="reaktion">
      <p><Countdown remaining={reaction.remaining ?? 0} label="Sekunder kvar att rösta" /> Vem reagerade bäst?</p>
      <div className="reaktion-rost" role="group" aria-label="Rösta på en spelare">
        {(reaction.me?.candidates ?? []).map(seat => (
          <button key={seat} onClick={() => { setPicked(true); vote(seat) }}>{names?.[seat - 1] ?? 'Nisse ' + seat}</button>
        ))}
      </div>
    </div>
  )
}

// Mobilen: egna bilder stannar här. Bara den valda skickas, och sedan finns ingen kvar.
export function ReaktionMobil({ reaction, names, send, vote }: { reaction: Reaction, names?: string[], send: (photo: string) => Promise<boolean>, vote: (seat: number) => void }) {
  const { stage, remaining, me } = reaction
  if (stage === 'voting' && me?.candidates) return <Ballot reaction={reaction} names={names} vote={vote} />

  const [camera, setCamera] = useState<MediaStream>()
  const [rolling, setRolling] = useState(false)
  const [photos, setPhotos] = useState<string[]>([])
  const [chosen, setChosen] = useState<number>()
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState('')
  const video = useRef<HTMLVideoElement>(null)
  const preview = useRef<HTMLCanvasElement>(null)
  const open = useRef(true)
  const zoom = useCameraZoom()
  const active = !!me && !me.sent && (stage === 'countdown' || stage === 'photos')
  const selected = chosen ?? photos.length - 1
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
  // Tiden är slut eller bilden är inne: kameran stängs och allt som inte valts tas bort.
  useEffect(() => {
    if (active) return
    setCamera(undefined)
    setPhotos([])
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

  function shoot() {
    const canvas = document.createElement('canvas')
    canvas.width = WIDTH
    canvas.height = HEIGHT
    if (!draw(canvas)) return
    setPhotos([...photos, canvas.toDataURL('image/jpeg', 0.7)])
    setChosen(undefined)
  }

  async function choose() {
    const photo = photos[selected]
    if (!photo || sending) return
    setSending(true)
    setPhotos([])
    setCamera(undefined)
    const ok = await send(photo)
    if (!open.current) return
    setSending(false)
    setChosen(undefined)
    // Efter tidens slut behålls ingen bild, inte ens en som inte kom fram.
    if (!ok && stillActive.current) {
      setProblem('Bilden kom inte fram.')
      setPhotos([photo])
    }
  }

  if (!me) return <div className="reaktion"><p role="status">Titta på TV:n.</p></div>
  if (me.sent) return <div className="reaktion"><p role="status"><span aria-hidden="true">✓</span> Din bild är skickad. Titta på TV:n.</p></div>
  if (!active) return <div className="reaktion"><p role="status">Titta på TV:n.</p></div>
  return (
    <div className="reaktion">
      <p><Countdown remaining={remaining ?? 0} label={stage === 'countdown' ? 'Nedräkning' : 'Sekunder kvar'} /> {stage === 'countdown' ? 'Gör dig redo' : 'Visa reaktionen'}</p>
      {camera ? (
        <div className="reaktion-kamera" role="application" aria-label="Kameran. Nyp, rulla eller tryck plus och minus för att zooma." {...zoom.stage}>
          <video ref={video} autoPlay playsInline muted aria-hidden="true"
            onLoadedData={event => {
              const film = event.currentTarget
              const shape = (film.videoWidth / film.videoHeight) / (WIDTH / HEIGHT)
              zoom.fill(Math.max(shape, 1 / shape))
              setRolling(true)
            }} />
          <canvas ref={preview} width={WIDTH} height={HEIGHT} data-zoom={zoom.zoom.toFixed(2)} />
          <button className="ut" aria-label="Zooma ut" title="Zooma ut" onClick={() => zoom.zoomBy(-.2)}>−</button>
          <button className="in" aria-label="Zooma in" title="Zooma in" onClick={() => zoom.zoomBy(.2)}>+</button>
        </div>
      ) : !sending && <button className={photos.length ? undefined : 'nasta'} onClick={startCamera}>📷 Starta kameran</button>}
      {(camera || photos.length > 0) && (
        <div className="reaktion-val">
          {camera && <button className={photos.length ? undefined : 'nasta'} disabled={!rolling || stage !== 'photos'} onClick={shoot}>📸 Ta bilden</button>}
          {photos.length > 0 && <button className="nasta" onClick={() => void choose()}><span aria-hidden="true">✔ </span>Skicka</button>}
        </div>
      )}
      {photos.length > 0 && (
          <div className="reaktion-bilder" role="group" aria-label="Dina bilder">
            {photos.map((photo, i) => (
              <button key={i} aria-pressed={i === selected} aria-label={`Bild ${i + 1}`} onClick={() => setChosen(i)}>
                <img src={photo} alt="" />
                {i === selected && <span aria-hidden="true">✓</span>}
              </button>
            ))}
          </div>
      )}
      {sending && <p role="status">Skickar …</p>}
      {problem && <p role="alert">{problem}</p>}
    </div>
  )
}
