import { useEffect, useState, type CSSProperties } from 'react'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { ElfPortrait } from '../ElfPortrait'
import { keepAwake } from '../awake'
import { Bana, bild, HINDER, seconds } from './Bana'
import type { Move } from './motion'
import { Ljus, Nivaer, Rullstol, useSensor, useStyrning } from './styrning'
import { useMotion } from './useMotion'
import './skridsko.css'
import { Resultattabell } from '../Resultattabell'

type Skating = NonNullable<GameView['skating']>
type Profile = Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo'>

export const RORELSER: [Move, symbol: string, namn: string][] = [['left', '⬅', 'Vänster'], ['jump', '⤴', 'Hoppa'], ['push', '⛸', 'Ta fart'], ['duck', '⤵', 'Ducka'], ['right', '➡', 'Höger']]
export const RATTA = { back: 'Backa.', middle: 'Ställ dig i mitten.', closer: 'Gå närmare.' }
const REDO = { full: '✓ Redo! Hela kroppen syns.', upper: '✓ Redo! Överkroppen räcker: luta, sträck upp, huka eller armarna ut.' }
export const GOLVET = 'Ta bort saker från golvet innan ni börjar.'

// Servern äger tiden. Här räknas bara visningen ned.
export function useCountdown(remaining: number) {
  const [left, setLeft] = useState(Math.ceil(remaining / 1000))
  useEffect(() => {
    const end = Date.now() + remaining
    const update = () => setLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000)))
    update()
    const timer = window.setInterval(update, 200)
    return () => window.clearInterval(timer)
  }, [remaining])
  return left
}

const KRASCH = { line: 'Du åkte in i klädlinan.', branch: 'Du åkte in i granbågen.', hole: 'Du plumsade i isvaken.', drift: 'Du hamnade i snödrivan.' }
const SYMBOL = { line: '⤵', branch: '⤵', hole: '⤴' }

// Nissen ses bakifrån på banan (#1078). Saknas baksidan visas framsidan.
export function Nisse({ elf }: { elf: Profile }) {
  const [missing, setMissing] = useState(false)
  return missing ? <ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} />
    : <img className="skridsko-bak" src={`/nissar/bak/${elf.id}.webp`} alt="" onError={() => setMissing(true)} />
}

// TV:n: nissarna på isen. Bara nissar och siffror, aldrig någon kamerabild.
export function SkridskoTv({ skating, names, profiles }: { skating: Skating, names?: string[], profiles: Profile[] }) {
  const left = useCountdown(skating.remaining)
  const name = (seat: number) => names?.[seat - 1] ?? 'Nisse ' + seat
  return (
    <div className="skridsko">
      <h2>Skridskoåkning</h2>
      {skating.results ? (
        <div className="skridsko-framme">
          <Resultattabell names={names} profiles={profiles} rows={skating.results.map(({ seat, place, ms, amount }) => ({ seat, place, points: amount, detail: seconds(ms), clock: true }))} />
        </div>
      ) : skating.stage === 'done' ? <p>Klart!</p> : (
        <>
          <p className="skridsko-lage">
            <span>Omgång {skating.round} av {skating.rounds}</span>
            {skating.stage === 'countdown'
              ? <strong> · {skating.round === 1 ? 'Ställ upp mobilerna. ' + GOLVET + ' ' : ''}Start om <span role="timer">{left}</span></strong>
              : <span> · <span role="timer">{left}</span> s kvar</span>}
          </p>
          <p className="skridsko-forklaring">{Object.values(HINDER).map(([image, gor]) => <span key={image}><img src={bild(image)} alt="" /> {gor}</span>)}</p>
          <Bana skating={skating} racer={seat => {
            const elf = profiles.find(p => p.seat === seat)
            return { name: name(seat), portrait: elf && <Nisse elf={elf} /> }
          }} />
        </>
      )}
    </div>
  )
}

// Så stor och så placerad ska man vara. Hela kroppen (huvud och fötter med luft över och under), eller i ett litet rum bara
// överkroppen. Båda visas tills man passar in. Då står den som gäller kvar, heldragen och bockad. Aldrig bara färg.
const FIGURER = {
  full: ['Hela kroppen', 'M20 10a7 7 0 1 1-.1 0ZM13 26H27Q31 27 31 32L34 55L30 56L27 39V90H22L21 62H19L18 90H13V39L10 56L6 55L9 32Q9 27 13 26Z', 7],
  upper: ['Bara överkroppen', 'M20 44a11 11 0 1 1-.1 0ZM-2 100V76Q-1 68 8 68H32Q41 68 42 76V100', 97]
} as const
export function Guide({ fits, mode }: { fits: boolean, mode?: keyof typeof FIGURER }) {
  return (
    <svg viewBox="0 0 40 100" role="img" aria-label={fits ? 'Guide: du står rätt' : 'Guide: så här ska du stå'} data-fits={fits} data-mode={fits ? mode : undefined}>
      {(['full', 'upper'] as const).filter(id => !fits || id === mode).map(id => {
        const [namn, form, y] = FIGURER[id]
        return (
          <g key={id} data-figur={id}>
            <path d={form} className="skridsko-guide-skugga" />
            <path d={form} className="skridsko-guide-linje" />
            {!fits && <text x="20" y={y}>{namn}</text>}
          </g>
        )
      })}
      {fits && <><circle cx="34" cy="10" r="5.5" /><text x="34" y="13" className="skridsko-guide-bock">✓</text></>}
    </svg>
  )
}

// Kameran och det den känner igen. Man styr med kroppen: här finns inga styrknappar (#1139). `test` är provläget, som
// också visar vad sensorn uppfattar.
function Kamera({ move, counts, test }: { move: (move: Move) => void, counts?: boolean, test?: boolean }) {
  const sensor = useSensor()
  const camera = useMotion(move, test ? sensor.read : undefined)
  const redo = camera.phase === 'ready' && camera.seen
  const fits = redo || (camera.phase === 'stand' && camera.seen && !camera.hint)
  return (
    <>
      <div className="skridsko-kamera" style={{ '--ratio': camera.ratio } as CSSProperties}>
        <video ref={camera.video} playsInline muted aria-label="Din kamera" />
        {counts && <canvas ref={camera.overlay} aria-hidden="true" />}
        {test && <Nivaer lines={camera.lines} />}
        <Guide fits={fits} mode={camera.mode} />
      </div>
      <p role="status" className="skridsko-kamerastatus" data-kamerafel={camera.error || undefined}>
        {camera.error ? KAMERAFEL
          : camera.phase === 'empty' ? 'Ställ mobilen stadigt och gå ur bild.'
          : redo ? REDO[camera.mode ?? 'full']
          : camera.hint ? RATTA[camera.hint]
          : camera.seen ? 'Stå still.'
          : 'Ställ dig i figuren.'}
      </p>
      <Ljus light={camera.light} redo={redo} />
      {!redo && camera.phase === 'stand' && <p>Händer inget? Tryck ↻ och gå helt ur bild en stund.</p>}
      {/* Bara besked om vad som känts igen, inget att trycka på. */}
      {counts ? (
        <ul className="skridsko-sett" aria-label="Det kameran ser">
          {RORELSER.map(([id, symbol, namn]) => (
            <li key={id} data-lit={camera.lit[id] !== undefined || undefined}>
              <span aria-hidden="true">{camera.lit[id] !== undefined ? '✓' : symbol}</span> {namn} {camera.counts[id] ?? 0}
            </li>
          ))}
        </ul>
      ) : <p className="skridsko-sett">{RORELSER.filter(([id]) => camera.lit[id] !== undefined).map(([id,, namn]) => <span key={id}>✓ {namn} </span>)}</p>}
      {test && sensor.panel(camera.light)}
      <button type="button" className="skridsko-om" aria-label="Börja om med kameran" onClick={camera.again}>↻</button>
    </>
  )
}

export const KAMERAFEL = 'Kameran går inte att använda. Tryck på ♿ för att styra med knappar.'

// Alternativet utan att hoppa och ducka (#1139): samma rörelser, lika snabbt, med tryck.
function Knappar({ move, counts }: { move: (move: Move) => void, counts?: boolean }) {
  const [pressed, setPressed] = useState<Partial<Record<Move, number>>>({})
  return (
    <div className="skridsko-knappar" role="group" aria-label="Rörelser">
      {RORELSER.map(([id, symbol, namn]) => (
        <button key={id} type="button" aria-label={namn} onClick={() => { move(id); setPressed(now => ({ ...now, [id]: (now[id] ?? 0) + 1 })) }}>
          <span aria-hidden="true">{symbol}</span>
          {counts && <small>{namn} {pressed[id] ?? 0}</small>}
        </button>
      ))}
    </div>
  )
}

function Styrning({ move, counts, test, racing }: { move: (move: Move) => void, counts?: boolean, test?: boolean, racing?: boolean }) {
  const [buttons, toggle] = useStyrning()
  return (
    <>
      {buttons ? <Knappar move={move} counts={counts} /> : <Kamera move={move} counts={counts} test={test} />}
      <Rullstol on={buttons} toggle={toggle} racing={racing} />
    </>
  )
}

export function SkridskoMobil({ skating, send }: { skating: Skating, send: (move: Move) => void }) {
  // Den som väntar väljer själv att öva (#1071). Kameran står sedan kvar och går över till åket utan ny fråga.
  const [practising, setPractising] = useState(false)
  const { me, stage } = skating
  // Kraschen står kvar i mobilen tills man själv åker igen (#1077).
  const [fallen, setFallen] = useState(me?.out)
  useEffect(() => {
    if (me?.out) setFallen(me.out)
    else if (me && stage === 'racing') setFallen(undefined)
  }, [me, stage])
  const out = me?.out ?? (me && stage === 'racing' ? undefined : fallen)
  const crash = out && (
    <div role="alert" className="skridsko-krasch">
      <span aria-hidden="true">💥</span>
      <p>{KRASCH[out.kind]}</p>
      <p>Din tid: {seconds(out.ms)}.</p>
      <p>Du kraschade. Titta på TV:n.</p>
    </div>
  )
  if (stage === 'done' || (!me && !skating.turn)) return crash ? <div className="skridsko">{crash}</div> : <p role="status">Titta på TV:n.</p>
  const ahead = me?.ahead
  return (
    <div className="skridsko">
      {crash}
      {skating.round === 1 && stage === 'countdown' && <p>{GOLVET}</p>}
      {!me && <p>Du åker i omgång {skating.turn}. Titta på TV:n.</p>}
      {!me && !practising && <button type="button" className="skridsko-ova" onClick={() => setPractising(true)}>⛸ Öva</button>}
      {me?.ms !== undefined && <p role="status">I mål! Titta på TV:n.</p>}
      {ahead && <p role="status" className="skridsko-kamerastatus">I ditt spår: {ahead.kind === 'drift' ? (ahead.side === 'left' ? '⬅' : '➡') : SYMBOL[ahead.kind]} {HINDER[ahead.kind][1]}</p>}
      {/* Samma kamera i övning och åk. I övningen skickas ingenting, så heatet påverkas inte. */}
      {(me || practising) && (
        <div className="skridsko-styr" hidden={!!me?.out}>
          <Styrning move={me ? send : () => {}} counts={!me} racing={!!me && stage === 'racing'} />
        </div>
      )}
    </div>
  )
}

// Provläget (?prova=skridskor): kameran och igenkänningen på egen hand, utan TV och utan spel.
export function SkridskoProva() {
  useEffect(() => keepAwake(true, () => {}), [])
  return (
    <main>
      <div className="skridsko skridsko-prova">
        <h1>Prova skridskoåkningen</h1>
        <p>{GOLVET}</p>
        <Styrning move={() => {}} counts test />
      </div>
    </main>
  )
}
