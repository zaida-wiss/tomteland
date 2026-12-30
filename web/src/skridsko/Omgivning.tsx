import type { CSSProperties } from 'react'
import { bild } from './Bana'

// Rörelsen vid sidorna av skridskobanorna (#1190). Allt står på fasta platser längs banan och ritas i samma perspektiv som
// hindren, så att det bara rör sig när åkarna kommer framåt, och fortare ju fortare de åker.
type Vy = { mitt: number, horisont: number, nara: number, bredd: number }
/** Hur långt ut från mitten sorten står, i halva isbredder. Över 1 är utanför isen. */
const SIDOR = [['gran', 1.45], ['lykta', 1.17], ['driva', 1.3]] as const
/** Från strax bakom kameran till så långt bort att det tonar in. */
const BAKOM = -1.5, BORT = 12

/** Platserna `steg`, `steg`·2 … (förskjutna med `start`) som syns från `camera`, längst bort först. */
function platser(camera: number, steg: number, start = 0) {
  const first = Math.floor((camera + BAKOM - start) / steg) + 1, last = Math.floor((camera + BORT - start) / steg)
  return Array.from({ length: last - first + 1 }, (_, i) => ({ k: last - i, u: (last - i) * steg + start - camera }))
}
const av = (k: number, count: number) => (k % count + count) % count
const round = (value: number) => Math.round(value * 100) / 100

/** `camera`: hur många tag kameran har åkt. */
export function Omgivning({ camera, mitt, horisont, nara, bredd, bend = () => 0 }: Vy & { camera: number, bend?: (u: number) => number }) {
  // `x` i halva isbredder från mitten, `hojd` över isen i samma mått.
  const at = (u: number, x: number, hojd = 0, anchor = '-50%, -100%'): CSSProperties => {
    const size = 3 / (3 + u), half = (nara - horisont) * bredd * size
    const y = horisont + (nara - horisont) * size - hojd * half
    return { transform: `translate(${round(mitt + x * half)}cqw, ${round(y)}cqh) scale(${Math.round(size * 1000) / 1000}) translate(${anchor})`, opacity: round(Math.min(1, (BORT - u) / 3)) }
  }
  return (
    <div className="skridsko-omgivning" aria-hidden="true">
      {/* Skär-spår i isen och snö i luften. */}
      {platser(camera, .7).map(({ k, u }) => <span key={'spar' + k} data-sak={'spar-' + k} className="kant-spar" style={at(u, bend(u) + (av(k * 3, 4) - 1.5) * .36 + .08, 0, '-50%, -50%')} />)}
      {platser(camera, .5, .2).map(({ k, u }) => <span key={'sno' + k} data-sak={'sno-' + k} className="kant-flinga" style={at(u, bend(u) + (av(k * 7, 16) - 7.5) * .22, .12 + av(k * 5, 8) * .05)} />)}
      {platser(camera, 2).flatMap(({ k, u }) => (['v', 'h'] as const).map(side => {
        // Höger sida ligger ett tag efter vänster, så att sakerna inte passerar parvis.
        const [kind, out] = SIDOR[av(k + (side === 'h' ? 1 : 0), 3)]!
        const bak = side === 'h' ? 1 : 0
        return <img key={side + k} data-sak={`${kind}-${side}${k}`} className={'kant-' + kind} src={bild(kind)} alt="" style={at(u + bak, side === 'v' ? -out : out)} />
      }))}
    </div>
  )
}
