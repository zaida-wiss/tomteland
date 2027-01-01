import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { ElfProfile, GameView, RaceRacer } from '@tomteland/shared'
import { Resultattabell } from '../Resultattabell'
import { bild, seconds } from '../skridsko/Bana'
import { Omgivning } from '../skridsko/Omgivning'
import { GOLVET, Nisse, useCountdown } from '../skridsko/Skridsko'
import { Akarkamera, HelaSkarmen, Nedrakning, lastFive, type Waiting, type Found } from '../skridsko/Akarkamera'
import { Rullstol, useStyrning } from '../skridsko/styrning'
import { keepAwake } from '../awake'
import '../skridsko/skridsko.css'
import './lopp.css'
import { LOPP_STEPS } from './steps'
import type { Side, Trouble } from './sway'

// Skridskoloppet (#1107): raka vägen till kyrkan. TV:n ser banan snett bakifrån och följer den sista som är kvar.
type Race = NonNullable<GameView['race']>
type Profile = Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo'>

/** Flyktpunkten i de fyra bilderna, i procent av höjden, från start till mål. */
const HORISONT = [38.4, 41, 44, 47.7]
/** När varje bild börjar och har tonat fram, som andel av banan. */
const TONING = [[0, 0], [.15, .35], [.45, .65], [.75, .92]] as const
const MITT = 51.4, NARA = 86
/** Halva isens bredd i procent av bildens, per procent under flyktpunkten. Samma för alla bilderna. */
const BREDD = 1.38
const between = (value: number, from: number, to: number) => to > from ? Math.min(1, Math.max(0, (value - from) / (to - from))) : 1

/** Resan mot kyrkan (0 = start, 1 = mål): hur mycket varje bild syns, och hur mycket den är inzoomad. */
export function journey(progress: number) {
  return TONING.map(([from, to], i) => ({
    shown: between(progress, from, to),
    zoom: 1 + between(progress, to, TONING[i + 2]?.[0] ?? 1.05) * .12
  }))
}

/** `ahead`: tag framför kameran. Längre bort blir allt mindre och närmare horisonten. */
function place(ahead: number, horizon: number) {
  const size = 3 / (3 + ahead)
  const y = horizon + (NARA - horizon) * size
  return { size, y, half: Math.min(48, BREDD * (y - horizon)) }
}
/** Banenheter till tag: fyra enheter är ett tag. Den sista kvar ligger ett tag framför kameran. */
const tag = (pos: number, camera: number) => Math.max(.5, 1 + (pos - camera) / 4)
const round = (value: number) => Math.round(value * 100) / 100
const at = (x: number, y: number, width: number, size: number): CSSProperties => ({ left: round(x) + '%', top: round(y) + '%', width: round(width) + '%', zIndex: Math.round(size * 100) })

// Mellan serverns besked räknas glidet och avdriften fram här, på samma sätt som på servern.
function useElapsed(race: Race) {
  const [elapsed, setElapsed] = useState<{ of: Race, ms: number }>()
  useEffect(() => {
    if (race.stage !== 'racing') return
    const start = Date.now()
    const timer = window.setInterval(() => setElapsed({ of: race, ms: Date.now() - start }), 100)
    return () => window.clearInterval(timer)
  }, [race])
  return elapsed?.of === race ? elapsed.ms : 0
}
function now(race: Race, racer: RaceRacer, elapsed: number): RaceRacer {
  if (racer.ms !== undefined || racer.out) return racer
  const dir = racer.side === 'left' ? -1 : racer.side === 'right' ? 1 : 0
  const left = Math.exp(-elapsed / race.tau)
  return {
    ...racer,
    pos: Math.min(race.length, racer.pos + racer.v * race.tau / 1000 * (1 - left)), v: racer.v * left,
    x: Math.max(-1, Math.min(1, racer.x + dir * race.drift * Math.max(0, elapsed - (racer.driftIn ?? 0))))
  }
}

function Bana({ race, names, profiles }: { race: Race, names?: string[], profiles: Profile[] }) {
  const elapsed = useElapsed(race)
  const racers = race.racers.map(racer => now(race, racer, elapsed))
  const active = racers.filter(r => r.ms === undefined && !r.out)
  // Bilden följer den sista som är kvar. Är ingen kvar stannar den hos den som kom längst.
  const camera = active.length ? Math.min(...active.map(r => r.pos)) : Math.max(0, ...racers.map(r => r.pos))
  // Sidorna (#1190) följer mitten av klungan, så att de rör sig när någon åker. Alla räknas, så att de aldrig backar.
  const klungan = racers.reduce((sum, r) => sum + r.pos, 0) / (racers.length || 1)
  const views = journey(camera / race.length)
  const horizon = views.reduce((y, view, i) => y + (HORISONT[i]! - y) * view.shown, HORISONT[0]!)
  const goal = place(tag(race.length, camera), horizon)
  return (
    <div className="skridsko-scen">
      <div className="skridsko-bana lopp-bana" data-follow={Math.round(camera)} data-moving={race.stage === 'racing' && active.length > 0}>
        {views.map((view, i) => (
          <img key={i} className="skridsko-vy" src={bild(`loppbanan-${i + 1}`)} alt=""
            style={{ '--zoom': view.zoom, '--syns': view.shown, transformOrigin: `${MITT}% ${HORISONT[i]}%` } as CSSProperties} />
        ))}
        <div className="skridsko-spel">
        <Omgivning camera={klungan / 4} mitt={MITT} horisont={horizon} nara={NARA} bredd={BREDD} />
        <img className="skridsko-hinder lopp-mal" src={bild('malbage')} alt="Mål" style={{ ...at(MITT, goal.y, Math.min(70, goal.half * 2.1), 0), zIndex: 1 }} />
        <ul className="skridsko-banor" aria-label="Banan">
          {racers.map((r, i) => {
            const { size, y, half } = place(Math.min(22, tag(r.pos, camera)), horizon)
            // Alla står bredvid varandra på samma linje. Mot kanten spelar platsen allt mindre roll: vid ±1 är man i drivan.
            const lane = (i - (racers.length - 1) / 2) / racers.length * 1.5
            // Skylten hålls inom bilden, också i drivan.
            const x = Math.min(91, Math.max(9, MITT + (lane * (1 - Math.abs(r.x)) + r.x) * half))
            const elf = profiles.find(p => p.seat === r.seat)
            const moving = race.stage === 'racing' && r.ms === undefined && !r.out && r.v > 1
            return (
              <li key={r.seat} data-seat={r.seat} data-pos={Math.round(r.pos)} data-x={round(r.x)} data-out={r.out ? 'drift' : undefined} data-moving={moving || undefined} data-edge={x < 20 ? 'left' : x > 80 ? 'right' : undefined}
                style={{ ...at(x, y, half * .4, size), zIndex: 2 + Math.round(size * 100) }}>
                {r.ms !== undefined ? <strong>🏁 {seconds(r.ms)}</strong> : r.out ? <strong>💥 {seconds(r.out.ms)}</strong> : null}
                <span className="skridsko-nisse">
                  {elf && <Nisse elf={elf} />}
                  {moving && <img className="lopp-is" src={bild('issprut')} alt="" />}
                  {r.out && <img className="lopp-sno" src={bild('snosprut')} alt="" />}
                </span>
                <span className="skridsko-namn">{names?.[r.seat - 1] ?? 'Nisse ' + r.seat}</span>
              </li>
            )
          })}
        </ul>
        </div>
      </div>
    </div>
  )
}

export function LoppTv({ race, names, profiles }: { race: Race, names?: string[], profiles: Profile[] }) {
  const left = useCountdown(race.remaining)
  return (
    <div className="skridsko lopp">
      {(race.results || race.stage === 'done') && <h2>Skridskolopp</h2>}
      {race.results ? (
        <div className="skridsko-framme lopp-framme">
          <Resultattabell names={names} profiles={profiles} rows={race.results.map(({ seat, place, ms, amount }) => ({ seat, place, points: amount, detail: ms === undefined ? 'Nådde inte målet' : seconds(ms), clock: ms !== undefined }))} />
        </div>
      ) : race.stage === 'done' ? <p>Klart!</p> : (
        <>
          <Nedrakning left={lastFive(race.stage, left)} />
          {/* All text på samma platta (#585). Före start ligger den under nissarna (#1380). */}
          <div className="lopp-rubrik" data-stage={race.stage}>
            <h2>Skridskolopp</h2>
            <p className="skridsko-lage">
              {race.rounds > 1 && <span>Heat {race.round} av {race.rounds} · </span>}
              {race.stage === 'countdown'
                ? <strong>{race.round === 1 ? 'Ställ upp mobilerna. ' + GOLVET + ' ' : ''}Start om <span role="timer">{left}</span></strong>
                : <span><span role="timer">{left}</span> s kvar</span>}
            </p>
            {/* Bara före start: under loppet får banan hela skärmen. */}
            {race.stage === 'countdown' && <p className="skridsko-forklaring"><span>✋🦵 Ena handen och andra benet utåt, byt: dubbel fart</span><span>❄ Stå inte länge åt ett håll</span></p>}
          </div>
          <Bana race={race} names={names} profiles={profiles} />
        </>
      )}
    </div>
  )
}

/** Så länge en knapptryckning lutar, innan nissen är i mitten igen. */
const TAP = 400
/** Så länge kvar åt ett håll innan det räknas som att man står där. */
const STAY = 1500
// Kameran (#1143, #1159) är densamma som på hinderbanan. Man styr med kroppen: här finns inga styrknappar.
function Kamera({ send, counts, ...camera }: { send: (side: Side, trouble?: Trouble, full?: boolean) => void, counts?: boolean, ready?: () => void, waiting?: Waiting, keep?: string, count?: number, racing?: boolean, hidden?: boolean, yourTurn?: boolean, children?: ReactNode }) {
  const [strides, setStrides] = useState(0)
  const sent = useRef('mid ')
  const held = useRef<{ side: Side, since: number, stroke: number }>({ side: 'mid', since: 0, stroke: -TAP })

  function lean(to: Side, trouble?: Trouble, full?: boolean) {
    const news = `${to} ${trouble ?? ''}${full ? ' full' : ''}`
    if (sent.current === news) return
    sent.current = news
    send(to, trouble, full)
  }
  function found(seen: Found, time: number) {
    if (seen.side !== held.current.side) held.current = { ...held.current, side: seen.side, since: time }
    if (seen.stroke) {
      // Ett skär: åt den sidan, och sedan mitten igen.
      held.current.stroke = time
      setStrides(n => n + 1)
      lean(seen.stroke, undefined, seen.kind === 'cross')
    } else if (seen.completed) {
      held.current.stroke = time
      lean(seen.completed, undefined, true)
    } else if (time - held.current.stroke >= TAP) {
      // Den som blir stående åt ett håll åker dit, som förut. Ett kort utslag är ingenting.
      lean(seen.side !== 'mid' && time - held.current.since >= STAY ? seen.side : 'mid', seen.trouble)
    }
  }
  return (
    <Akarkamera steps={LOPP_STEPS} done="✓ Redo! Vänster hand och höger ben, sedan tvärtom: dubbel fart." onFound={found} {...camera} children={<>
      {counts && <p>Skär: {strides}</p>}
      {camera.children}
    </>} />
  )
}

// Alternativet utan att röra sig (#1143): tryck växelvis, lika snabbt som skären får komma.
function Knappar({ send, counts }: { send: (side: Side, trouble?: Trouble, full?: boolean) => void, counts?: boolean }) {
  const [strides, setStrides] = useState(0)
  const last = useRef<Side>('mid')
  const back = useRef(0)
  function tap(side: Side) {
    send(side)
    if (side !== last.current) setStrides(n => n + 1)
    last.current = side
    window.clearTimeout(back.current)
    back.current = window.setTimeout(() => send('mid'), TAP)
  }
  return (
    <>
      <div className="skridsko-knappar lopp-knappar" role="group" aria-label="Gunga">
        {(['left', 'right'] as const).map(id => (
          <button key={id} type="button" aria-label={id === 'left' ? 'Vänster' : 'Höger'} onClick={() => tap(id)}>
            <span aria-hidden="true">{id === 'left' ? '⬅' : '➡'}</span>
          </button>
        ))}
      </div>
      {counts && <p>Skär: {strides}</p>}
    </>
  )
}

type Styr = { send: (side: Side, trouble?: Trouble, full?: boolean) => void, counts?: boolean, ready?: () => void, waiting?: Waiting, keep?: string, count?: number, racing?: boolean, hidden?: boolean, yourTurn?: boolean, leave?: () => void }
function Styrning({ send, counts, racing, leave, ...camera }: Styr) {
  const [buttons, toggle] = useStyrning()
  const corner = (
    <>
      {leave && <button type="button" className="skridsko-om" aria-label="Avsluta övningen" onClick={leave}>✕</button>}
      <Rullstol on={buttons} toggle={toggle} racing={racing} />
    </>
  )
  return buttons ? <>{camera.yourTurn && <p role="status">Din tur!</p>}<Nedrakning left={camera.count} /><Knappar send={send} counts={counts} />{corner}</>
    : <Kamera send={send} counts={counts} racing={racing} {...camera}>{corner}</Kamera>
}

// Provläget (?prova=skridskolopp): stegen, kanterna och skären, utan TV och utan spel.
export function LoppProva() {
  useEffect(() => keepAwake(true, () => {}), [])
  return (
    <main>
      <div className="skridsko skridsko-prova">
        <h1>Prova skridskoloppet</h1>
        <p>{GOLVET}</p>
        <Kamera send={() => {}} counts />
      </div>
    </main>
  )
}

export function LoppMobil({ race, send, ready, paused, waiting }: { race: Race, send: (side: Side, trouble?: Trouble, full?: boolean) => void, ready?: () => void, paused?: boolean, waiting?: Waiting }) {
  const left = useCountdown(race.remaining)
  // Under väntan på allas Redo går serverns klocka inte: då räknas inget ned.
  const count = ready || waiting ? undefined : lastFive(race.stage, left)
  // Gemensam uppställning (#1159): alla ställer in sin kamera samtidigt, också de som åker senare.
  const setup = !!(ready || waiting)
  // Den som väntar väljer själv att öva. Kameran står sedan kvar och går över till åket utan ny fråga.
  const [practising, setPractising] = useState(false)
  const { me, stage } = race
  // #1159: har man åkt i drivan visas bara det, tills loppet är slut. Servern minns det.
  const out = me ? me.out : race.fallen
  const crash = out && (
    <HelaSkarmen inline={paused}>
      <div role="alert" className="skridsko-krasch">
        <span aria-hidden="true">❄</span>
        <p>Du hamnade i snödrivan.</p>
        <p>Din tid: {seconds(out.ms)}. Titta på TV:n.</p>
      </div>
    </HelaSkarmen>
  )
  if (stage === 'done' || (!me && !race.turn && !setup && !crash)) return crash ? <div className="skridsko">{crash}</div> : <p role="status">Titta på TV:n.</p>
  const resting = !!me?.out || me?.ms !== undefined
  return (
    <div className="skridsko">
      {crash}
      {!crash && race.round === 1 && stage === 'countdown' && <p>{GOLVET}</p>}
      {!crash && !me && !setup && <p>Du åker i heat {race.turn}. Titta på TV:n.</p>}
      {!crash && !me && !setup && !practising && <button type="button" className="skridsko-ova" onClick={() => setPractising(true)}>⛸ Öva</button>}
      {me?.ms !== undefined && <p role="status">I mål! Din tid: {seconds(me.ms)}. Titta på TV:n.</p>}
      {/* Samma kamera i övning och åk. I övningen skickas ingenting, så heatet påverkas inte. */}
      {(me || practising || setup) && (
        <div className="skridsko-styr" hidden={resting || (!me && !!crash)}>
          <Styrning count={me ? count : undefined} waiting={waiting} keep="lopp" send={me ? send : () => {}} counts={!me} ready={ready} yourTurn={!!me && !setup && stage === 'countdown'} racing={!!me && stage === 'racing'}
            hidden={resting || paused || (!me && !!crash)} leave={me || setup ? undefined : () => setPractising(false)} />
        </div>
      )}
    </div>
  )
}
