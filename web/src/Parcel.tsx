import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { ElfPortrait } from './ElfPortrait'
import { TittaPaTv } from './Narrator'
import { beep } from './sound'
import './parcel.css'

type Parcel = NonNullable<GameView['parcel']>
type Profiles = Pick<ElfProfile, 'id' | 'seat' | 'face' | 'photo' | 'playerName'>[]

// Poängen räknas upp mellan serverns uppdateringar.
function useCounting(parcel: Parcel, paused: boolean) {
  const [, tick] = useState(0)
  const from = useRef({ key: '', at: 0 })
  const key = `${parcel.round}-${parcel.holder}-${parcel.ms}-${paused}`
  if (from.current.key !== key) from.current = { key, at: Date.now() }
  const running = parcel.stage === 'playing' && !paused
  useEffect(() => {
    if (!running) return
    let second = 0
    const timer = setInterval(() => {
      tick(n => n + 1)
      // Paketet tickar likadant hela tiden, utan förvarning.
      const now = Math.floor(Date.now() / 1000)
      if (now !== second) {
        second = now
        beep([now % 2 ? 900 : 700], 0.05)
      }
    }, 250)
    return () => clearInterval(timer)
  }, [running])
  return Math.floor(((parcel.ms ?? 0) + (running ? Date.now() - from.current.at : 0)) / 1000)
}

export function ParcelTv({ parcel, names, profiles, paused }: { parcel: Parcel, names?: string[], profiles: Profiles, paused: boolean }) {
  const name = (seat: number) => names?.[seat - 1] ?? 'Nisse ' + seat
  const counted = useCounting(parcel, paused)
  const line = useRef<HTMLOListElement>(null)
  const parcelBox = useRef<HTMLSpanElement>(null)
  const playing = parcel.stage === 'playing'
  const banked = Math.floor((parcel.ms ?? 0) / 1000)
  // Paketet flyttar sig synligt till den som håller det.
  useLayoutEffect(() => {
    const holder = line.current?.querySelector<HTMLElement>(`[data-seat="${parcel.holder}"] .parcel-figur`)
    const box = parcelBox.current
    if (!holder || !box) return
    box.style.left = `${holder.offsetLeft + holder.offsetWidth / 2}px`
    box.style.top = `${holder.offsetTop + holder.offsetHeight * .5}px`
  })
  // Två rader när det behövs. Ordningen fortsätter på rad två.
  const rows = parcel.players.length > 8 ? 2 : 1
  const columns = Math.ceil(parcel.players.length / rows)
  // Med många tomtar är kolumnerna smala: bara siffran, och nissenamnet utan ”-Nisse”.
  const crowded = columns > 8
  const points = (n: number) => crowded ? String(n) : `${n} poäng`
  // Det längsta namnet får delas vid ordfogen.
  const label = (seat: number) => crowded ? name(seat).replace(/-Nisse$/, '').replace('Mjölkmustasch', 'Mjölk\u200bmustasch') : name(seat)
  // Efter sista smällen räcker en rubrik. Poängen visas i resultatlistan som kommer sedan.
  if (parcel.stage === 'done') return <p className="parcel-slut">Alla paket har smällt</p>
  return (
    <div className="parcel-tv" data-rows={rows} data-crowded={crowded || undefined}>
      <p className="parcel-rubrik" role="status">
        {`Omgång ${parcel.round} av ${parcel.rounds}. ` + (playing ? 'Tick, tack …' : `PANG! Det smällde för ${name(parcel.holder)}.`)}
      </p>
      <ol ref={line} style={{ '--kolumner': columns } as CSSProperties}>
        {parcel.players.map(player => {
          const elf = profiles.find(profile => profile.seat === player.seat)
          const holds = playing && player.seat === parcel.holder
          return (
            <li key={player.seat} data-seat={player.seat} data-holds={holds || undefined} data-soot={player.soot || undefined}>
              <b className="parcel-poang">
                {holds ? points(player.points + counted - banked) : parcel.stage === 'boom' ? points(player.points) : '\u00a0'}
              </b>
              <span className="parcel-figur" aria-hidden="true">
                <ElfPortrait id={elf?.id ?? 'e' + player.seat} face={elf?.face} photo={elf?.photo} view="full" />
                {player.soot && <Sot />}
              </span>
              <span className="parcel-namn">{label(player.seat)}</span>
              <span className="parcel-totalt">Totalt {player.total}</span>
            </li>
          )
        })}
        {playing && <li className="parcel-paket" aria-hidden="true"><span ref={parcelBox}>🎁</span></li>}
      </ol>
    </div>
  )
}

// Sot i ansiktet och på kroppen (figuren mörknar i CSS) och fläckar på snön runt om.
function Sot() {
  const spots = [[12, 88, 9], [30, 95, 6], [74, 93, 8], [90, 86, 5], [58, 97, 4], [6, 70, 3], [94, 66, 4], [22, 30, 4], [80, 24, 5]]
  return (
    <svg className="parcel-sot" viewBox="0 0 100 100" preserveAspectRatio="none">
      {spots.map(([x, y, r]) => <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={r} ry={r * .6} fill="#141112" opacity=".85" />)}
    </svg>
  )
}

export function ParcelMobile({ parcel, pass }: { parcel: Parcel, pass: () => void }) {
  if (parcel.stage !== 'playing' || !parcel.mine) return parcel.stage === 'done' ? null : <TittaPaTv />
  return (
    <div className="parcel-mobil">
      <button type="button" className="parcel-skicka" onClick={pass}>
        <span aria-hidden="true">🎁</span>
        Skicka vidare
      </button>
    </div>
  )
}
