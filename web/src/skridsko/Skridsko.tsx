import { useEffect, useState, type ReactNode } from 'react'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { ElfPortrait } from '../ElfPortrait'
import { keepAwake } from '../awake'
import { Bana, bild, HINDER, seconds } from './Bana'
import { HINDER_STEPS } from '../lopp/steps'
import { Akarkamera, HelaSkarmen, Nedrakning, lastFive, type Waiting, KAMERAFEL, type Ahead, type Found } from './Akarkamera'
import { Rullstol, useStyrning } from './styrning'
import './skridsko.css'
import { Resultattabell } from '../Resultattabell'

type Skating = NonNullable<GameView['skating']>
type Profile = Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo'>

export { KAMERAFEL }
export type Move = 'sprint' | 'push' | 'jump' | 'duck' | 'left' | 'right'

export const RORELSER: [Move, symbol: string, namn: string][] = [['left', '⬅', 'Vänster'], ['jump', '⤴', 'Hoppa'], ['push', '⛸', 'Ta fart'], ['duck', '⤵', 'Ducka'], ['right', '➡', 'Höger']]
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
          <Nedrakning left={lastFive(skating.stage, left)} />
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

const REDO = '✓ Redo! Hand och motsatt ben ger dubbel fart. Arm och ben åt samma sida svänger.'
/** Vad hindret kräver, för kamerans besked. */
const AHEAD = { hole: 'jump', line: 'duck', branch: 'duck', drift: 'turn' } as const

// Kameran är densamma som i loppet (#1159). Här räknas också vad den har sett, i övningen och i provläget.
function Kamera({ move, counts, ...camera }: { move: (move: Move) => void, counts?: boolean, ready?: () => void, waiting?: Waiting, keep?: string, count?: number, ahead?: Ahead, racing?: boolean, hidden?: boolean, children?: ReactNode }) {
  const [seen, setSeen] = useState<Partial<Record<Move, number>>>({})
  function made(id: Move) {
    move(id)
    const shown = id === 'sprint' ? 'push' : id
    setSeen(now => ({ ...now, [shown]: (now[shown] ?? 0) + 1 }))
  }
  function found({ stroke, kind, jump, duck, turn }: Found) {
    // Arm och ben åt samma sida är en sväng och ger ingen fart i sig.
    if (stroke && kind === 'cross') made('sprint')
    else if (stroke && kind === 'single') made('push')
    if (jump) made('jump')
    if (duck) made('duck')
    if (turn) made(turn)
  }
  return (
    <Akarkamera steps={HINDER_STEPS} done={REDO} onFound={found} {...camera} children={<>
      {/* Bara besked om vad som känts igen, inget att trycka på. */}
      {counts && (
        <ul className="skridsko-sett" aria-label="Det kameran ser">
          {RORELSER.map(([id, symbol, namn]) => (
            <li key={id}><span aria-hidden="true">{symbol}</span> <span className="akar-sr">{namn}</span> {seen[id] ?? 0}</li>
          ))}
        </ul>
      )}
      {camera.children}
    </>} />
  )
}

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

type Styr = { move: (move: Move) => void, counts?: boolean, ready?: () => void, waiting?: Waiting, keep?: string, count?: number, ahead?: Ahead, racing?: boolean, hidden?: boolean, yourTurn?: boolean, leave?: () => void }
function Styrning({ move, counts, racing, leave, ...camera }: Styr) {
  const [buttons, toggle] = useStyrning()
  const corner = (
    <>
      {leave && <button type="button" className="skridsko-om" aria-label="Avsluta övningen" onClick={leave}>✕</button>}
      <Rullstol on={buttons} toggle={toggle} racing={racing} />
    </>
  )
  return buttons ? <>{camera.yourTurn && <p role="status">Din tur!</p>}<Nedrakning left={camera.count} /><Knappar move={move} counts={counts} />{corner}</>
    : <Kamera move={move} counts={counts} racing={racing} {...camera}>{corner}</Kamera>
}

export function SkridskoMobil({ skating, send, ready, paused, waiting }: { skating: Skating, send: (move: Move) => void, ready?: () => void, paused?: boolean, waiting?: Waiting }) {
  const left = useCountdown(skating.remaining)
  // Under väntan på allas Redo går serverns klocka inte: då räknas inget ned.
  const count = ready || waiting ? undefined : lastFive(skating.stage, left)
  // Gemensam uppställning (#1159): alla ställer in sin kamera samtidigt, också de som åker senare.
  const setup = !!(ready || waiting)
  // Den som väntar väljer själv att öva (#1071). Kameran står sedan kvar och går över till åket utan ny fråga.
  const [practising, setPractising] = useState(false)
  const [buttons] = useStyrning()
  const { me, stage } = skating
  // #1159: har man kraschat visas bara det, tills man själv åker igen eller spelet är slut. Servern minns det.
  const out = me ? me.out : skating.fallen
  const crash = out && (
    <HelaSkarmen inline={paused}>
      <div role="alert" className="skridsko-krasch">
        <span aria-hidden="true">💥</span>
        <p>{KRASCH[out.kind]}</p>
        <p>Din tid: {seconds(out.ms)}.</p>
        <p>Du kraschade. Titta på TV:n.</p>
      </div>
    </HelaSkarmen>
  )
  if (stage === 'done' || (!me && !skating.turn && !setup && !crash)) return crash ? <div className="skridsko">{crash}</div> : <p role="status">Titta på TV:n.</p>
  const ahead = me?.ahead
  const says = ahead && `I ditt spår: ${ahead.kind === 'drift' ? (ahead.side === 'left' ? '⬅' : '➡') : SYMBOL[ahead.kind]} ${HINDER[ahead.kind][1]}`
  const resting = !!me?.out || me?.ms !== undefined
  return (
    <div className="skridsko">
      {crash}
      {!crash && skating.round === 1 && stage === 'countdown' && <p>{GOLVET}</p>}
      {!crash && !me && !setup && <p>Du åker i omgång {skating.turn}. Titta på TV:n.</p>}
      {!crash && !me && !setup && !practising && <button type="button" className="skridsko-ova" onClick={() => setPractising(true)}>⛸ Öva</button>}
      {me?.ms !== undefined && <p role="status">I mål! Titta på TV:n.</p>}
      {/* Med kameran igång sägs det på kameraskärmen. */}
      {says && !resting && <p role={buttons ? 'status' : undefined} className="skridsko-kamerastatus">{says}</p>}
      {/* Samma kamera i övning och åk. I övningen skickas ingenting, så heatet påverkas inte. */}
      {(me || practising || setup) && (
        <div className="skridsko-styr" hidden={resting || (!me && !!crash)}>
          <Styrning count={me ? count : undefined} waiting={waiting} keep="hinder" move={me ? send : () => {}} counts={!me} ready={ready} yourTurn={!!me && !setup && stage === 'countdown'} racing={!!me && stage === 'racing'}
            hidden={resting || paused || (!me && !!crash)} leave={me || setup ? undefined : () => setPractising(false)}
            ahead={ahead && !resting && stage === 'racing' ? { kind: AHEAD[ahead.kind], text: says!, ms: ahead.in } : undefined} />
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
        <Styrning move={() => {}} counts />
      </div>
    </main>
  )
}
