import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import type { GameView } from '@tomteland/shared'

// Skridskobanan på TV:n (#1052): sedd snett bakifrån. Bakgrunden står still, så fartkänslan kommer från det som rör sig
// ovanpå: hinder och pilar från horisonten, spår i isen, saker längs kanten och snö.
type Skating = NonNullable<GameView['skating']>
type Kind = Skating['track'][number]['kind']

export const HINDER: Record<Kind, [bild: string, gor: string]> = { log: ['stock', 'Hoppa!'], hole: ['hal', 'Hoppa eller sväng!'], branch: ['gren', 'Ducka!'] }
export const bild = (name: string) => `/skridsko/${name}.webp`

// Bakgrundsbildens flyktpunkt och isens bredd, i procent av bilden.
const MITT = 50.5, HORISONT = 42.3, NARA = 96
/** `ahead`: tag framför kameran. Längre bort blir allt mindre och närmare horisonten. */
function place(ahead: number) {
  const size = 3 / (3 + ahead)
  const y = HORISONT + (NARA - HORISONT) * size
  return { size, y, half: (y - HORISONT) / (77 - HORISONT) * 49.5 }
}
const at = (x: number, y: number, width: number, size: number): CSSProperties => ({ left: x + '%', top: y + '%', width: width + '%', zIndex: Math.round(size * 100) })

const between = (value: number, from: number, to: number) => Math.min(1, Math.max(0, (value - from) / (to - from)))
/** Resan mot kyrkan (0 = start, 1 = mål): zoomen i varje bild och hur mycket av bilderna halvvägs och framme som syns.
 * Toningarna är långa, så att det aldrig hoppar till. */
export function journey(progress: number) {
  const p = between(progress, 0, 1)
  return {
    zoom: [1 + between(p, 0, .6) * .2, 1 + between(p, .25, .95) * .2, 1 + between(p, .65, 1) * .08] as const,
    halfway: between(p, .25, .6), arrived: between(p, .65, .95)
  }
}
const VYER = ['', '-halvvags', '-framme']

// Sant en liten stund efter varje tag, så att omgivningen bara far förbi när någon åker.
function useMoving(distance: number) {
  const [moving, setMoving] = useState(false)
  useEffect(() => {
    if (!distance) return
    setMoving(true)
    const timer = window.setTimeout(() => setMoving(false), 1200)
    return () => window.clearTimeout(timer)
  }, [distance])
  return moving
}

const SIDOR = ['gran', 'lykta', 'driva', 'gran', 'lykta', 'driva']
const flera = (count: number) => Array.from({ length: count }, (_, i) => i)

export function Bana({ skating, racer }: { skating: Skating, racer: (seat: number) => { name: string, portrait: ReactNode } }) {
  const moving = useMoving(skating.racers.reduce((sum, r) => sum + r.pos, 0))
  const skaters = skating.racers.filter(r => r.ms === undefined)
  const followed = skaters.length ? skaters : skating.racers
  // Kameran följer mitten av klungan, så att varje tag för världen närmare.
  const camera = followed.reduce((sum, r) => sum + r.pos, 0) / (followed.length || 1) - 1
  const { zoom, halfway, arrived } = journey((camera + 1) / skating.length)
  const things = [
    ...skating.track.flatMap(({ at: spot, kind, side }) => [
      // Hålet ligger på andra sidan än pilen pekar.
      { key: kind + spot, u: spot + .6 - camera, image: HINDER[kind][0], alt: HINDER[kind][1], wide: kind === 'branch' ? 1.6 : kind === 'log' ? .9 : .8, off: side === 'left' ? .35 : side === 'right' ? -.35 : 0 },
      ...side ? [{ key: 'pil' + spot, u: spot - 1.4 - camera, image: side === 'left' ? 'vanster' : 'hoger', alt: side === 'left' ? 'Sväng vänster' : 'Sväng höger', wide: .6, off: side === 'left' ? -.2 : .2 }] : []
    ]),
    { key: 'mal', u: skating.length + .6 - camera, image: 'mal', alt: 'Mål', wide: 1.8, off: 0 }
  ]
  return (
    <div className="skridsko-scen">
      <div className="skridsko-bana" data-moving={moving}>
        {[1, halfway, arrived].map((shown, i) => (
          <img key={i} className="skridsko-vy" src={`/bakgrunder/skridskobanan${VYER[i]}.webp`} alt="" style={{ '--zoom': zoom[i], '--syns': shown } as CSSProperties} />
        ))}
        <div className="skridsko-dekor" aria-hidden="true">
          {flera(7).map(i => <span key={i} className="skridsko-spar" style={{ '--x': (i - 3) * 17, '--i': i * 3 % 7 } as CSSProperties} />)}
          {SIDOR.map((name, i) => <img key={i} src={bild(name)} alt="" className={'skridsko-' + name} style={{ '--dir': i % 2 ? 1 : -1, '--i': i } as CSSProperties} />)}
          {flera(16).map(i => <span key={i} className="skridsko-flinga" style={{ '--x': (i * 37 % 16 - 7.5) * 8, '--y': i * 23 % 16 * 6 - 30, '--i': i } as CSSProperties} />)}
        </div>
        {things.filter(t => t.u > -.6 && t.u < 14).map(({ key, u, image, alt, wide, off }) => {
          const { size, y, half } = place(u)
          return <img key={key} className={'skridsko-hinder skridsko-' + image} src={bild(image)} alt={alt} style={at(MITT + off * half, y, wide * half, size)} />
        })}
        <ul className="skridsko-banor" aria-label="Banan">
          {skating.racers.map(({ seat, pos, waiting, ms }, i) => {
            const { size, y, half } = place(Math.min(12, Math.max(0, pos - camera)))
            const off = (i - (skating.racers.length - 1) / 2) / skating.racers.length * 1.5
            const { name, portrait } = racer(seat)
            return (
              <li key={seat} data-seat={seat} data-pos={pos} style={at(MITT + off * Math.min(half, 55), y, 22 * size, size + .01)}>
                {ms !== undefined ? <strong>🏁 {seconds(ms)}</strong> : waiting ? <strong>{HINDER[waiting][1]}</strong> : null}
                <span className="skridsko-nisse">{portrait}<span aria-hidden="true">⛸</span></span>
                <span className="skridsko-namn">{name}</span>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

export const seconds = (ms: number) => (ms / 1000).toLocaleString('sv-SE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' s'
