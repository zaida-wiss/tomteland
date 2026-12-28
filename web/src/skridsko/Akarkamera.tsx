import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { createFollower } from '../lopp/follow'
import { createSteps, createTurn, type Step, type StepId, TURN_HOLD, TURN_HOLD_ARM } from '../lopp/steps'
import { Ljus } from './styrning'
import { useCamera } from './useCamera'
import './akarkamera.css'

// Gemensam kamera för båda skridskobanorna (#1143, #1159): samma steg, inställning och streck. När den är igång har den
// hela skärmen, med en instruktion i taget. Mätningen sker i mobilen och ingen bild lämnar den.

type Seen = ReturnType<ReturnType<typeof createFollower>['update']>
export type Found = Seen & { turn?: 'left' | 'right' }
export type Ahead = { kind: 'jump' | 'duck' | 'turn', text: string, ms: number }

export const KAMERAFEL = 'Kameran går inte att använda. Tryck på ♿ för att styra med knappar.'
/** Så länge före ett hinder som beskedet visas. Samma som servern ger (`WARN`). */
export const WARN = 3000
/** Så länge man får öva när testet är klart, innan det räknas som Redo. */
const PRACTICE = 30
/** Så länge man ska stå i mitten, och hålla armarna ute, för att det ska räknas. */
const CENTRED = 800
const ARMS = 600
/** Så länge ett streck lyser efter en rörelse, så att man hinner se att den räknades. */
const LIT = 1200

// Ljudsignal för den som står en bit ifrån mobilen. Går den inte att spela syns det ändå.
function beep(pitch: number) {
  try {
    const sound = new AudioContext(), tone = sound.createOscillator(), level = sound.createGain()
    tone.frequency.value = pitch
    level.gain.value = .2
    tone.connect(level).connect(sound.destination)
    tone.start()
    tone.stop(sound.currentTime + .25)
    tone.onended = () => void sound.close()
  } catch { /* inget ljud i den här webbläsaren */ }
}

/** De sista sekunderna före start: stora siffror och ett pip för varje, på mobilen och på TV:n. */
export function Nedrakning({ left }: { left?: number }) {
  useEffect(() => { if (left) beep(left === 1 ? 1320 : 880) }, [left])
  return left ? <p className="skridsko-nedrakning" aria-live="assertive">{left}</p> : null
}
/** Sekunden att räkna ned med, bara under de fem sista före start. */
export const lastFive = (stage: string, left: number) => stage === 'countdown' && left > 0 && left <= 5 ? left : undefined

/** Sekunder kvar till hindret, och om det är dags att säga till. */
function useSoon(ahead?: Ahead) {
  const [left, setLeft] = useState<number>()
  useEffect(() => {
    if (!ahead) return setLeft(undefined)
    const end = Date.now() + ahead.ms
    const update = () => setLeft(end - Date.now())
    update()
    const timer = window.setInterval(update, 200)
    return () => window.clearInterval(timer)
  }, [ahead?.kind, ahead?.ms])
  return ahead && left !== undefined && left <= WARN && left > -500 ? Math.max(0, Math.ceil(left / 1000)) : undefined
}

/** Visar det som gäller just nu ensamt på skärmen, till exempel kraschbeskedet: resten av appen döljs (#1159). */
export function HelaSkarmen({ inline, children }: { inline?: boolean, children: ReactNode }) {
  return inline || typeof document === 'undefined' ? <>{children}</> : createPortal(<div className="akar-full akar-ensam">{children}</div>, document.body)
}

/** Vad kameran har lärt sig om en spelare som klarat testet, så att det bara görs en gång. */
function recall(key?: string): { half?: number, at?: number } | undefined {
  try { return key ? JSON.parse(sessionStorage.getItem(key) ?? 'null') ?? undefined : undefined } catch { return undefined }
}
/** Redo men väntar på andra: rösten för att starta ändå. */
export type Waiting = { votes: number, needed: number, voted: boolean, start: () => void }

export function Akarkamera({ steps, done: ready_text, onFound, ready, waiting, ahead, racing, hidden, keep, count, yourTurn, children }: {
  steps: Step[], done: string, onFound: (found: Found, time: number) => void, ready?: () => void, waiting?: Waiting, ahead?: Ahead,
  racing?: boolean, hidden?: boolean,
  /** Var det klarade testet sparas, per spelare. Utan nyckel görs det varje gång. */
  keep?: string, count?: number, yourTurn?: boolean, children?: ReactNode
}) {
  const follower = useRef<{ height: number, eye: ReturnType<typeof createFollower> }>(undefined)
  // En flik är en spelare, och adressen skiljer rummen åt.
  const key = keep && typeof location !== 'undefined' ? `tomteland.akar.${keep}.${location.pathname}${location.search}` : undefined
  const [saved] = useState(() => recall(key))
  const half = useRef(saved?.half)
  const at = useRef(saved?.at)
  const [guide] = useState(() => createSteps(steps, saved ? steps.length : 0))
  const [turner] = useState(createTurn)
  const [{ step, hint, note, remaining }, setStep] = useState(() => ({ ...guide.update(0, false, []), hint: undefined as string | undefined }))
  const [seen, setSeen] = useState<Found>()
  const [charge, setCharge] = useState<{ charge: number, side?: string }>({ charge: 0 })
  const [lit, setLit] = useState<Partial<Record<'left' | 'right' | 'jump' | 'duck', number>>>({})
  const since = useRef<{ centred?: number, arms?: number }>({})
  const current = useRef(saved ? steps.length : 0)
  const turns = steps.some(s => s.id === 'hoppa')

  function flash(what: 'left' | 'right' | 'jump' | 'duck', time: number) {
    setLit(now => ({ ...now, [what]: time }))
    window.setTimeout(() => setLit(now => now[what] === time ? { ...now, [what]: undefined } : now), LIT)
  }

  const camera = useCamera((pixels, width, height, time) => {
    if (follower.current?.height !== height) {
      follower.current = { height, eye: createFollower(width, height) }
      if (half.current) follower.current.eye.calibrate(half.current, at.current)
    }
    const eye = follower.current.eye
    const found: Found = eye.update(pixels, time)
    const turn = turner.update(time, found.same ?? 'mid', found.legs ? TURN_HOLD : TURN_HOLD_ARM)
    if (turns) {
      found.turn = turn.turn
      setCharge(turn)
    }
    const held = (key: 'centred' | 'arms', on: boolean, long: number) => {
      since.current[key] = on ? since.current[key] ?? time : undefined
      return on && time - since.current[key]! >= long
    }
    const made: StepId[] = []
    if (held('centred', found.centred, CENTRED)) made.push('mitt')
    // Armbågarna mäts bara när det är deras tur, så att ett skär senare inte flyttar strecken.
    const measure = steps[current.current]?.id === 'armar'
    if (held('arms', measure && found.span !== undefined, ARMS)) {
      half.current = found.span!
      at.current = found.spanAt
      eye.calibrate(found.span!, found.spanAt)
      made.push('armar')
    }
    if (found.jump) { made.push('hoppa'); flash('jump', time) }
    if (found.duck) { made.push('ducka'); flash('duck', time) }
    // I loppet räcker det att handen är ute åt rätt håll: en ensam hand ger också fart, så ingen fastnar.
    const side = turns ? found.turn : found.arm
    if (side) made.push(side === 'left' ? 'vanster' : 'hoger')
    if (found.stroke) flash(found.stroke, time)
    if (found.turn) flash(found.turn, time)
    const next = guide.update(time, found.seen, made)
    current.current = next.step
    setStep(next)
    setSeen(found)
    onFound(found, time)
  })

  const done = step === steps.length
  useEffect(() => {
    if (done && key) try { sessionStorage.setItem(key, JSON.stringify({ half: half.current, at: at.current })) } catch { /* privat läge: testet görs om */ }
  }, [done, key])
  // Fastnar man går det att börja om med kameran och mätningen.
  const again = () => { follower.current = undefined; camera.again() }
  useEffect(() => { if (step) beep(440 + step * 110) }, [step])
  const start = useRef(ready)
  start.current = ready
  // Den som just klarat testet får öva en stund. Har man redan övat räknas man som redo direkt.
  const practised = useRef(!!saved)
  const [practice, setPractice] = useState<number>()
  useEffect(() => {
    if (!done || !ready) return
    if (practised.current) return start.current?.()
    const end = Date.now() + PRACTICE * 1000
    const update = () => {
      const left = Math.ceil((end - Date.now()) / 1000)
      setPractice(Math.max(0, left))
      if (left <= 0) start.current?.()
    }
    update()
    const timer = window.setInterval(update, 250)
    return () => {
      window.clearInterval(timer)
      setPractice(undefined)
      practised.current = true
    }
  }, [done, !!ready])
  const soon = useSoon(ahead)
  const warned = soon !== undefined
  useEffect(() => { if (warned) beep(880) }, [warned, ahead?.kind])

  const lines = seen?.lines
  // Bilden speglas, som i en spegel: skärmens x är ett minus bildens.
  const x = (image: number) => `${Math.round((1 - image) * 1000) / 10}%`
  const y = (image: number) => `${Math.round(Math.min(1, Math.max(0, image)) * 1000) / 10}%`
  const out = (side: 'left' | 'right') => side === 'left' ? 1 : -1
  // Hopplinjen ligger vid golvet, strax ovanför fötterna. Ducklinjen vid axlarna, där duck mäts. Båda hålls inne i bilden.
  const floor = lines?.floor ?? 1
  const hopp = Math.min(.95, Math.max(.7, floor - Math.max(.05, lines?.jumpAt ?? 0)))
  const duck = Math.min(hopp - .15, (lines?.shoulders ?? .4) + (lines?.duckAt ?? .08))
  // Grönt med bock när man har klarat det, och kvar så.
  const cleared = (id: StepId) => steps.findIndex(s => s.id === id) < step
  const marked = (side: 'left' | 'right') => seen?.arm === side || (seen?.legs ? seen.leg === side : seen?.side === side)

  const view = (
    <div className="akar-full" hidden={hidden}>
      {!camera.error && !racing && (
        <ol className="akar-steg" aria-label="Gör så här">
          {steps.map(({ id, icon, text }, i) => (
            <li key={id} data-done={i < step || undefined} aria-current={i === step ? 'step' : undefined}>
              <span aria-hidden="true">{i < step ? '✓' : icon}</span><span className="akar-sr">{text}{i < step ? ' – klart' : ''}</span>
            </li>
          ))}
        </ol>
      )}
      <div className="akar-yta">
        <div className="akar-bild" style={{ '--ratio': camera.ratio } as CSSProperties}>
          <video ref={camera.video} playsInline muted aria-label="Din kamera" />
          {!camera.error && <span className="akar-mitt" aria-hidden="true" />}
          {lines && step >= 2 && (['left', 'right'] as const).map(side => (
            <span key={side} aria-hidden="true">
              <span className="akar-streck" data-side={side} data-del="arm" data-lit={lit[side] !== undefined || undefined}
                style={{ left: x(lines.from + out(side) * lines.arm), top: 0, height: y(lines.armTo) }}>
                <b>{seen.arm === side ? '✓' : ''}✋</b>
              </span>
              <span className="akar-streck" data-side={side} data-del="ben" data-lit={lit[side] !== undefined || undefined}
                style={{ left: x(lines.from + out(side) * lines.leg), top: y(lines.legFrom), bottom: 0 }}>
                <b>{(seen.legs ? seen.leg === side : marked(side)) ? '✓' : ''}🦵</b>
              </span>
            </span>
          ))}
          {/* Hopp- och ducklinjen syns hela tiden, också innan något är mätt och när bara överkroppen syns. */}
          {turns && !camera.error && (
            <>
              <span className="akar-hopp" data-lit={lit.jump !== undefined || undefined} data-next={warned && ahead?.kind === 'jump' || undefined} style={{ top: y(hopp) }} aria-hidden="true">
                <b>{lit.jump !== undefined || !racing && cleared('hoppa') ? '✓' : '⤴'} HOPPA</b>
              </span>
              <span className="akar-duck" data-lit={lit.duck !== undefined || undefined} data-next={warned && ahead?.kind === 'duck' || undefined} style={{ top: y(duck) }} aria-hidden="true">
                <b>{lit.duck !== undefined || !racing && cleared('ducka') ? '✓' : '⤵'} DUCKA</b>
              </span>
              {lines && <span className="akar-du" style={{ top: y(Math.min(.96, floor + lines.offset)) }} aria-hidden="true">● {lines.floor < 1 ? 'fötter' : 'hopp'}</span>}
              {lines && <span className="akar-du" style={{ top: y(lines.shoulders + lines.offset) }} aria-hidden="true">● du</span>}
            </>
          )}
          {charge.side && charge.charge > .3 && (
            <span className="akar-laddar" data-side={charge.side} aria-hidden="true">{charge.side === 'left' ? '⬅' : '➡'} <meter value={charge.charge} /></span>
          )}
        </div>
      </div>
      {/* Turen har kommit (#1159): inget test görs om, bara beskedet och nedräkningen. */}
      {yourTurn && <p role="status" className="akar-tur">Din tur!</p>}
      {count ? <Nedrakning left={count} /> : warned && ahead ? <p role="status" className="akar-strax" data-kind={ahead.kind}>{ahead.text} {soon > 0 && <span>{soon}</span>}</p> : (
        <p role="status" className="skridsko-kamerastatus" data-kamerafel={camera.error || undefined}>
          {camera.error ? KAMERAFEL
            : done ? (racing ? '' : ready_text)
            : `Steg ${step + 1} av ${steps.length}: ${steps[step]!.text}.`}
        </p>
      )}
      {!!practice && <p className="akar-ova">Öva: <span role="timer">{practice}</span> s kvar. Redo startar.</p>}
      {/* Ett tips i taget. */}
      {!camera.error && !racing && (camera.dark ? <Ljus light="dark" redo={done} />
        // Mörk bakgrund på ena sidan gör den sidan svagare.
        : seen?.dim ? <p><span aria-hidden="true">💡</span> Det är mörkt till {seen.dim === 'left' ? 'vänster' : 'höger'}. Tänd en lampa där, eller flytta dig.</p>
        : hint ? <p><span aria-hidden="true">💡</span> {hint}</p>
        : note && !done ? <p>{note}</p>
        : step === 0 ? <Ljus redo={done} />
        : !done && seen && !seen.legs && step > 1 ? <p>Benen syns inte: arm och tyngd räcker.</p> : null)}
      <div className="akar-fot">
        {/* Redo går inte att trycka på förrän rörelserna har lyst grönt. */}
        {ready && <button type="button" className="akar-redo" disabled={remaining.length > 0} aria-describedby={remaining.length ? 'akar-kvar' : undefined} onClick={ready}>Redo</button>}
        {ready && remaining.length > 0 && <small id="akar-kvar">Kvar: {remaining.join(', ')}</small>}
        {waiting && <button type="button" className="akar-redo" disabled={waiting.voted} onClick={waiting.start}>Starta ändå</button>}
        {waiting && <small>{waiting.votes} av {waiting.needed} röster</small>}
        {(camera.error || hint && !done) && <button type="button" className="skridsko-om" aria-label="Börja om med kameran" onClick={again}>↻</button>}
        {children}
      </div>
    </div>
  )
  // Medan kameran är igång döljs resten av appen (akarkamera.css), så att inget konkurrerar om skärmen.
  return typeof document === 'undefined' ? view : createPortal(view, document.body)
}
