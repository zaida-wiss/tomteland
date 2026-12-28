import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import type { GameView } from '@tomteland/shared'

// Skridskobanan på TV:n (#1052): sedd snett bakifrån. Bakgrunden står still, så fartkänslan kommer från det som rör sig
// ovanpå: hinder och pilar från horisonten, spår i isen, saker längs kanten och snö.
type Skating = NonNullable<GameView['skating']>
type Kind = Skating['track'][number]['kind']

export const HINDER: Record<Kind, [bild: string, gor: string]> = { hole: ['hal', 'Hoppa!'], line: ['lina', 'Ducka!'], branch: ['gren', 'Ducka!'], drift: ['driva', 'Byt spår!'] }
export const bild = (name: string) => `/skridsko/${name}.webp`

// Bakgrundsbildens flyktpunkt och isens bredd, i procent av bilden.
const MITT = 50.5, HORISONT = 42.3, NARA = 96
/** Ett spårs bredd som andel av halva isen. Fyra spår, 0 längst till vänster. */
const SPAR = .36
const spar = (lane: number, half: number) => MITT + (lane - 1.5) * SPAR * half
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

// Nissarna glider av sig själva. Mellan serverns besked räknas de fram här, men aldrig förbi nästa rad hinder.
function useElapsed(skating: Skating) {
  const [elapsed, setElapsed] = useState<{ of: Skating, ms: number }>()
  useEffect(() => {
    if (skating.stage !== 'racing') return
    const start = Date.now()
    const timer = window.setInterval(() => setElapsed({ of: skating, ms: Date.now() - start }), 100)
    return () => window.clearInterval(timer)
  }, [skating])
  return elapsed?.of === skating ? elapsed.ms : 0
}

const SIDOR = ['gran', 'lykta', 'driva', 'gran', 'lykta', 'driva']
const flera = (count: number) => Array.from({ length: count }, (_, i) => i)

export function Bana({ skating, racer }: { skating: Skating, racer: (seat: number) => { name: string, portrait: ReactNode } }) {
  const elapsed = useElapsed(skating)
  const racers = skating.racers.map(r => ({ ...r, here: r.ms !== undefined || r.out ? r.pos : Math.min(r.stop, r.pos + elapsed / skating.glide) }))
  const skaters = racers.filter(r => r.ms === undefined && !r.out)
  const followed = skaters.length ? skaters : racers
  // Kameran följer mitten av klungan, så att världen kommer närmare.
  const camera = followed.reduce((sum, r) => sum + r.here, 0) / (followed.length || 1) - 1
  const { zoom, halfway, arrived } = journey((camera + 1) / skating.length)
  const things = [
    ...skating.track.flatMap(({ at: spot, lane, kind, side }) => [
      { key: `${spot}-${lane}`, lane, kind: kind as Kind | undefined, u: spot + .4 - camera, image: HINDER[kind][0], alt: HINDER[kind][1], wide: SPAR * .9 },
      // Tipspilen i snödrivans spår visar ett spår man kan byta till.
      ...side ? [{ key: `pil-${spot}`, lane, kind: undefined, u: spot - 1.4 - camera, image: side === 'left' ? 'vanster' : 'hoger', alt: `Tips: byt spår åt ${side === 'left' ? 'vänster' : 'höger'}`, wide: SPAR * .7 }] : []
    ]),
    { key: 'mal', lane: 1.5, kind: undefined, u: skating.length + .6 - camera, image: 'mal', alt: 'Mål', wide: 1.8 }
  ]
  // Spåren går förbi nederkanten, så att de når dit också när lagret dras ihop i helskärm (#1140).
  const nere = 130
  return (
    <div className="skridsko-scen">
      <div className="skridsko-bana" data-moving={skating.stage === 'racing' && skaters.length > 0}>
        {[1, halfway, arrived].map((shown, i) => (
          <img key={i} className="skridsko-vy" src={`/bakgrunder/skridskobanan${VYER[i]}.webp`} alt="" style={{ '--zoom': zoom[i], '--syns': shown } as CSSProperties} />
        ))}
        <div className="skridsko-spel">
        {/* Spåren i isen, i perspektiv. */}
        <svg className="skridsko-spar-is" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {[0, 1, 2, 3, 4].map(k => <line key={k} x1={MITT} y1={HORISONT} x2={MITT + (k - 2) * SPAR * (nere - HORISONT) / (77 - HORISONT) * 49.5} y2={nere} />)}
        </svg>
        <div className="skridsko-dekor" aria-hidden="true">
          {flera(7).map(i => <span key={i} className="skridsko-spar" style={{ '--x': (i - 3) * 17, '--i': i * 3 % 7 } as CSSProperties} />)}
          {SIDOR.map((name, i) => <img key={i} src={bild(name)} alt="" className={'skridsko-' + name} style={{ '--dir': i % 2 ? 1 : -1, '--i': i } as CSSProperties} />)}
          {flera(16).map(i => <span key={i} className="skridsko-flinga" style={{ '--x': (i * 37 % 16 - 7.5) * 8, '--y': i * 23 % 16 * 6 - 30, '--i': i } as CSSProperties} />)}
        </div>
        {things.filter(t => t.u > -.6 && t.u < 14).map(({ key, lane, kind, u, image, alt, wide }) => {
          const { size, y, half } = place(u)
          return <img key={key} data-lane={kind && lane} data-kind={kind} className={'skridsko-hinder skridsko-' + image} src={bild(image)} alt={alt} style={at(spar(lane, half), y, wide * half, size)} />
        })}
        <ul className="skridsko-banor" aria-label="Banan">
          {racers.map(({ seat, pos, here, lane, act, ms, out }) => {
            const { size, y, half: is } = place(Math.min(12, Math.max(0, here - camera)))
            // Längst ner är isen bredare än bilden. Nissar och namn hålls inom den.
            const half = Math.min(is, 55)
            // Två i samma spår delar på bredden, så att ingen ligger ovanpå någon annan.
            const sharing = racers.filter(r => r.lane === lane)
            const width = SPAR * half / sharing.length, share = sharing.findIndex(r => r.seat === seat)
            const x = spar(lane, half) + (share - (sharing.length - 1) / 2) * width
            const { name, portrait } = racer(seat)
            return (
              <li key={seat} data-seat={seat} data-pos={pos} data-lane={lane} data-share={share || undefined} data-act={out ? undefined : act?.move} data-out={out?.kind} style={at(x, y, width * .95, out ? 1.5 : 2 + size)}>
                {ms !== undefined ? <strong>🏁 {seconds(ms)}</strong> : out ? <strong>💥 {seconds(out.ms)}</strong> : null}
                {/* Åkarna ritas ovanpå hindren, och de som kraschat under dem som åker. */}
                {/* Ny nyckel för varje rörelse, så att den spelas upp på nytt. */}
                <span key={act?.at} className="skridsko-nisse">
                  {portrait}<span className="skridsko-skridsko" aria-hidden="true">⛸</span>
                  {out && <span className="skridsko-fall" aria-hidden="true"><img src={bild(HINDER[out.kind][0])} alt="" /><span>{out.kind === 'hole' ? '💦' : '💫'}</span></span>}
                </span>
                <span className="skridsko-namn">{name}</span>
              </li>
            )
          })}
        </ul>
        </div>
      </div>
    </div>
  )
}

export const seconds = (ms: number) => (ms / 1000).toLocaleString('sv-SE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' s'
