import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { Icon } from './Icon'
import { Vantevy } from './Vantevy'
import type { GameView } from '@tomteland/shared'
import { useCameraZoom } from './cameraZoom'
import { useCountdown } from './GissaTiden'
import './reaktionsfoto.css'
import { Resultattabell, type Resultatprofiler } from './Resultattabell'
import { ReadAloud } from './ReadAloud'
import { blandaOrdning } from './wyrOrder'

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

const nisse = (names: string[] | undefined, seat: number) => names?.[seat - 1] ?? 'Nisse ' + seat

// #531: klistermärkena är egna teckningar: tomteluva, pepparkaka, polkagris, snöflinga och stjärna.
const STICKERS = [
  <><path d="M4 24C6 12 12 4 20 5c5 1 8 5 8 10l-4-3 0 12Z" fill="#d6232f" /><rect x="2" y="22" width="25" height="7" rx="3.5" fill="#fff" /><circle cx="27" cy="16" r="4" fill="#fff" /></>,
  <><g stroke="#b06a2c" strokeWidth="7" strokeLinecap="round"><path d="M7 14h18M16 14v7M16 20l-6 8M16 20l6 8" /></g><circle cx="16" cy="8" r="6" fill="#b06a2c" /><g fill="#fff"><circle cx="14" cy="7" r="1" /><circle cx="18" cy="7" r="1" /><circle cx="16" cy="17" r="1.3" /></g></>,
  <><path d="M10 29V11a6.5 6.5 0 0 1 13 0v3" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" /><path d="M10 29V11a6.5 6.5 0 0 1 13 0v3" fill="none" stroke="#d6232f" strokeWidth="6" strokeDasharray="4 4" /></>,
  <><circle cx="16" cy="16" r="15" fill="#12406b" /><path d="M16 4v24M5.6 10l20.8 12M5.6 22l20.8-12M12 6l4 4 4-4M12 26l4-4 4 4" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></>,
  <polygon points="16,2 20,11 30,12 22.5,19 25,29 16,23.5 7,29 9.5,19 2,12 12,11" fill="#ffd36b" stroke="#7a4b00" strokeWidth="1.5" />
]

// Alla foton på en gång i högst tre rader, så att alla hinner visas och inget kapas, med 2 som med 30.
export function Collage({ photos, names }: { photos: Photo[], names?: string[] }) {
  const rows = photos.length <= 5 ? 1 : photos.length <= 12 ? 2 : 3
  const columns = Math.max(1, Math.ceil(photos.length / rows))
  // Två ramar intill varandra, i sidled eller höjdled, får aldrig samma utseende.
  const shift = columns % 5 === 3 ? 1 : 2
  return (
    <div className="collage" style={{ '--rader': rows, '--kolumner': columns } as CSSProperties}>
      {photos.map(({ seat, photo }, i) => {
        const look = (i + shift * Math.floor(i / columns)) % 5
        return (
          <figure className={'ram ram-' + look} key={seat} style={{ animationDelay: i * 150 + 'ms' }}>
            <div>
              <img src={photo} alt={`${nisse(names, seat)}s reaktion`} />
              <svg className={'klister klister-' + look} viewBox="0 0 32 32" aria-hidden="true">{STICKERS[look]}</svg>
            </div>
            <figcaption>{nisse(names, seat)}</figcaption>
          </figure>
        )
      })}
    </div>
  )
}

// #530: utfallet efter sista omgången. Ställningen syns inte förrän då.
export function Utfall({ results, names, profiles }: { results: NonNullable<Reaction['results']>, names?: string[], profiles?: Resultatprofiler }) {
  return <Resultattabell names={names} profiles={profiles} rows={results.map(({ seat, votes, place, amount }) => (
    { seat, place, points: amount, detail: `${votes} ${votes === 1 ? 'röst' : 'röster'}` }))} />
}

// TV:n: frasen, ett foto i taget i 2 sekunder, och sedan collaget medan man röstar. Vem som saknar foto står aldrig någonstans.
export function ReaktionTv({ reaction, names, profiles, fetchPhotos }: { reaction: Reaction, names?: string[], profiles?: Resultatprofiler, fetchPhotos: () => Promise<Photo[]> }) {
  const { stage, phrase, clip, remaining, round, rounds, results } = reaction
  const visible = stage === 'showing' || stage === 'voting'
  const [photos, setPhotos] = useState<Photo[]>([])
  const [index, setIndex] = useState(0)
  useEffect(() => {
    if (!visible) return
    let current = true
    fetchPhotos().then(list => { if (current) setPhotos(list) }).catch(() => { /* Utan svar visas bara frasen. */ })
    return () => { current = false; setPhotos([]); setIndex(0) }
  }, [visible, round])
  useEffect(() => {
    if (index >= photos.length - 1) return
    const timer = window.setTimeout(() => setIndex(index + 1), 2000)
    return () => window.clearTimeout(timer)
  }, [photos, index])
  const shown = stage === 'showing' ? photos[index] : undefined
  const name = shown && nisse(names, shown.seat)
  return (
    <div className="reaktion">
      {stage !== 'done' && stage !== 'voting' && <p>{`Omgång ${round} av ${rounds}`}</p>}
      {stage !== 'done' && <p className={'reaktion-fras' + (visible ? ' liten' : '')} data-testid="fras">{phrase}</p>}
      {/* TV:n läser själv (#1407): frasen, sedan vad man ska göra och frasen en gång till, och till sist att man ska rösta. */}
      {stage !== 'done' && stage !== 'voting' && clip && <ReadAloud key={clip} clip={stage === 'photos' ? `reaktion-ta-bild+${clip}` : clip} auto={stage !== 'showing'} shared />}
      {stage === 'voting' && <ReadAloud clip="reaktion-rosta+reaktion-vem" auto dold />}
      {stage === 'countdown' && <Countdown remaining={remaining ?? 0} label="Nedräkning" />}
      {stage === 'photos' && <><p>Visa reaktionen. Ta en bild med mobilen.</p><Countdown remaining={remaining ?? 0} label="Sekunder kvar" /></>}
      {stage === 'voting' && <>
        {/* En enda rad, så att collaget får plats också med 30 spelare. */}
        <p className="reaktion-rosta">{`Omgång ${round} av ${rounds} · `}<span>Rösta på mobilen.</span> <Countdown remaining={remaining ?? 0} label="Sekunder kvar att rösta" /></p>
        {photos.length > 0 && <Collage photos={photos} names={names} />}
      </>}
      {shown && (
        <figure key={shown.seat} className="reaktion-foto">
          <img src={shown.photo} alt={`${name}s reaktion`} />
          <figcaption>{name}</figcaption>
        </figure>
      )}
      {stage === 'done' && (results?.length ? <Utfall results={results} names={names} profiles={profiles} /> : <p>Klart!</p>)}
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

// #530: mobilen visar bara namnen, aldrig foton. Man kan inte rösta på sig själv.
export function Rostlista({ candidates, names, vote }: { candidates: number[], names?: string[], vote: (seat: number) => void }) {
  // Blandad en gång per telefon och omgång (#592), så att ingen ser på var man trycker.
  const [order] = useState(() => blandaOrdning(candidates.length).map(i => candidates[i]!))
  return (
    <div className="reaktion-rost" role="group" aria-label="Rösta på en spelare">
      {order.filter(seat => candidates.includes(seat)).map(seat => <button key={seat} onClick={() => vote(seat)}>{nisse(names, seat)}</button>)}
    </div>
  )
}

// Mobilen: kameran är framme och varje tagen bild blir en miniatyr. Den som visas stort skickas in.
export function ReaktionMobil({ reaction, names, send, vote }: { reaction: Reaction, names?: string[], send: (photo: string) => Promise<boolean>, vote: (seat: number) => void }) {
  const { stage, phrase, clip, remaining, me } = reaction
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
  if (stage === 'voting') return <div className="reaktion">
    {me.voted ? <Vantevy />
      : me.candidates?.length ? <>
        <div className="reaktion-uppdrag">
          <Countdown remaining={remaining ?? 0} label="Sekunder kvar att rösta" />
          <p>Vem reagerade bäst?</p>
          <ReadAloud clip="reaktion-vem" shared />
        </div>
        <Rostlista candidates={me.candidates} names={names} vote={vote} />
      </> : <p role="status">Titta på TV:n.</p>}
  </div>
  if (me.sent) return <div className="reaktion">{stage === 'countdown' || stage === 'photos'
    ? <Vantevy />
    : <p role="status"><span aria-hidden="true">✓</span> Din bild är skickad. Titta på TV:n.</p>}</div>
  if (!active) return <div className="reaktion"><p role="status">Titta på TV:n.</p></div>
  return (
    <div className="reaktion">
      {/* Det man ska reagera på, samma fras som på TV:n (#1408), med ljudknapp (#1407). */}
      <div className="reaktion-uppdrag">
        <Countdown remaining={remaining ?? 0} label={stage === 'countdown' ? 'Nedräkning' : 'Sekunder kvar'} />
        <p data-testid="fras">{phrase}</p>
        {clip && <ReadAloud clip={clip} shared />}
      </div>
      {camera || photos.length > 0 ? (
        <Bildplats photo={big} video={video} preview={preview} stage={zoom.stage} zoom={zoom.zoom} zoomBy={zoom.zoomBy}
          onLoaded={film => {
            const shape = (film.videoWidth / film.videoHeight) / (WIDTH / HEIGHT)
            zoom.fill(Math.max(shape, 1 / shape))
            setRolling(true)
          }} />
      ) : !sending && <button className="nasta" onClick={startCamera}><Icon name="camera" />Starta kameran</button>}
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
