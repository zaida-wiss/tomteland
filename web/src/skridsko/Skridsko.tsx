import { useEffect, useState } from 'react'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { ElfPortrait } from '../ElfPortrait'
import { keepAwake } from '../awake'
import type { Move } from './motion'
import { useMotion } from './useMotion'
import './skridsko.css'

type Skating = NonNullable<GameView['skating']>
type Obstacle = Skating['track'][number]['kind']
type Profile = Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo'>

// Symbol och ord säger vad man ska göra, aldrig färgen.
const HINDER: Record<Obstacle, [symbol: string, gor: string]> = { log: ['🪵', 'Hoppa!'], hole: ['🕳️', 'Hoppa eller sväng!'], branch: ['🌲', 'Ducka!'] }
const RORELSER: [Move, symbol: string, namn: string][] = [['left', '⬅', 'Vänster'], ['jump', '⤴', 'Hoppa'], ['push', '⛸', 'Ta fart'], ['duck', '⤵', 'Ducka'], ['right', '➡', 'Höger']]
const RATTA = {
  back: 'Backa, hela du ska synas, och stå still.',
  middle: 'Ställ dig mitt i bilden och stå still.',
  closer: 'Gå närmare och stå still.'
}
const GOLVET = 'Ta bort saker från golvet innan ni börjar.'
const seconds = (ms: number) => (ms / 1000).toLocaleString('sv-SE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' s'

// Servern äger tiden. Här räknas bara visningen ned.
function useCountdown(remaining: number) {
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

// TV:n: nissarna på isen. Bara nissar och siffror, aldrig någon kamerabild.
export function SkridskoTv({ skating, names, profiles }: { skating: Skating, names?: string[], profiles: Profile[] }) {
  const left = useCountdown(skating.remaining)
  const name = (seat: number) => names?.[seat - 1] ?? 'Nisse ' + seat
  const columns = skating.racers.length > 20 ? 3 : skating.racers.length > 8 ? 2 : 1
  return (
    <div className="skridsko">
      <h2>Skridskoåkning</h2>
      {skating.results ? (
        <ol className="skridsko-resultat" aria-label="Resultat">
          {skating.results.map(({ seat, place, ms, amount }) => (
            <li key={seat}><strong>{place}. </strong><span>{name(seat)}</span> <span>{seconds(ms)}</span>{!!amount && <span> +{amount} 🪙</span>}</li>
          ))}
        </ol>
      ) : skating.stage === 'done' ? <p>Klart!</p> : (
        <>
          <p className="skridsko-lage">
            <span>Omgång {skating.round} av {skating.rounds}</span>
            {skating.stage === 'countdown'
              ? <strong> · {skating.round === 1 ? 'Ställ upp mobilerna. ' + GOLVET + ' ' : ''}Start om <span role="timer">{left}</span></strong>
              : <span> · <span role="timer">{left}</span> s kvar</span>}
          </p>
          <p className="skridsko-forklaring">{Object.values(HINDER).map(([symbol, gor]) => <span key={gor}><span aria-hidden="true">{symbol}</span> {gor}</span>)}</p>
          <ul className="skridsko-banor" aria-label="Banan" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${Math.ceil(skating.racers.length / columns)}, minmax(0, 1fr))` }}>
            {skating.racers.map(({ seat, pos, waiting, ms }) => {
              const elf = profiles.find(p => p.seat === seat)
              return (
                <li key={seat} data-seat={seat} data-pos={pos}>
                  <span className="skridsko-namn">{name(seat)}</span>
                  <span className="skridsko-is">
                    {skating.track.map(({ at, kind }) => (
                      <span key={at} className="skridsko-hinder" style={{ left: at / skating.length * 100 + '%' }} role="img" aria-label={HINDER[kind][1]}>{HINDER[kind][0]}</span>
                    ))}
                    <span className="skridsko-nisse" style={{ left: pos / skating.length * 100 + '%' }}>
                      {elf && <ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} />}
                      <span aria-hidden="true">⛸</span>
                    </span>
                    {/* På den sida av banan där nissen inte står. */}
                    <span className="skridsko-status" data-side={pos * 2 < skating.length ? 'right' : 'left'}>{ms !== undefined ? '🏁 ' + seconds(ms) : waiting ? <strong>{waiting === 'hole' ? 'Hoppa/sväng!' : HINDER[waiting][1]}</strong> : ''}</span>
                  </span>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}

// Kameran och det den känner igen. Knapparna gör samma sak för den som inte kan eller vill röra sig.
function Kamera({ move, counts }: { move: (move: Move) => void, counts?: boolean }) {
  const camera = useMotion(move)
  return (
    <>
      <div className="skridsko-kamera">
        <video ref={camera.video} playsInline muted aria-label="Din kamera" />
        {counts && <canvas ref={camera.overlay} aria-hidden="true" />}
      </div>
      <p role="status" className="skridsko-kamerastatus">
        {camera.error ? 'Kameran går inte att använda. Använd knapparna.'
          : camera.phase === 'empty' ? 'Ställ mobilen stadigt och gå ur bild.'
          : camera.phase === 'stand' ? camera.hint ? RATTA[camera.hint] : 'Ställ dig så att hela du syns, och stå still.'
          : '✓ Redo. Rör dig!'}
      </p>
      <div className="skridsko-knappar" role="group" aria-label="Rörelser">
        {RORELSER.map(([id, symbol, namn]) => (
          <button key={id} type="button" aria-label={namn} data-lit={camera.lit[id] !== undefined || undefined} onClick={() => move(id)}>
            <span aria-hidden="true">{camera.lit[id] !== undefined ? '✓' : symbol}</span>
            {counts && <small>{namn} {camera.counts[id] ?? 0}</small>}
          </button>
        ))}
      </div>
      <button type="button" className="skridsko-om" aria-label="Börja om med kameran" onClick={camera.again}>↻</button>
    </>
  )
}

export function SkridskoMobil({ skating, send }: { skating: Skating, send: (move: Move) => void }) {
  if (skating.stage === 'done' || !skating.me) return <p role="status">Titta på TV:n.</p>
  return (
    <div className="skridsko">
      {skating.round === 1 && skating.stage === 'countdown' && <p>{GOLVET}</p>}
      {skating.me.ms !== undefined && <p role="status">I mål! Titta på TV:n.</p>}
      <Kamera move={send} />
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
        <p>{GOLVET} Gör sedan: ett ben ut åt sidan, hopp, duck, steg åt vänster och höger.</p>
        <Kamera move={() => {}} counts />
      </div>
    </main>
  )
}
