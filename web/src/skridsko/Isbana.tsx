// Den gemensamma slingrande isbanan på TV:n (#1052), ritad i kod ovanpå bakgrundsbilderna i samma perspektiv som hindren.
type Vy = { mitt: number, horisont: number, nara: number, bredd: number }
/** Var linjerna slutar: nedanför bilden, så att de når dit också när lagret dras ihop i helskärm (#1140). */
const NERE = 130
const STEG = 60
/** Ritytan går utanför bilden åt sidorna och nedåt, så att inget klipps när lagret dras ihop i helskärm. */
const RAM = '-25 0 150 135'
const round = (value: number) => Math.round(value * 1000) / 1000

/** Punkterna längs en linje `off` halva isbredder från mitten, från nederkanten till horisonten. */
function linje({ mitt, horisont, nara, bredd }: Vy, bend: (u: number) => number, off: number) {
  const storst = (NERE - horisont) / (nara - horisont)
  return Array.from({ length: STEG + 1 }, (_, i) => {
    const size = storst * (1 - i / STEG)
    const half = (nara - horisont) * bredd * size
    // Vid horisonten är bredden noll, och där spelar svängen ingen roll.
    return [round(mitt + (size ? bend(3 / size - 3) + off : 0) * half), round(horisont + (nara - horisont) * size)] as const
  })
}
const punkter = (list: ReturnType<typeof linje>) => list.map(p => p.join(',')).join(' ')

/** Snön som täcker bildens raka is. Den ligger stilla, och bildens zoom mot flyktpunkten ändrar inte dess kanter. */
export function Sno(vy: Vy) {
  const kant = (vy.nara - vy.horisont) * vy.bredd * (NERE - vy.horisont) / (vy.nara - vy.horisont)
  return (
    <svg className="skridsko-sno" viewBox={RAM} preserveAspectRatio="none" aria-hidden="true">
      <polygon points={`${vy.mitt},${vy.horisont} ${round(vy.mitt + kant)},${NERE} ${round(vy.mitt - kant)},${NERE}`} />
    </svg>
  )
}

/** `spar`: ett spårs bredd i halva isbredder. `bend`: banans sidoläge `u` tag framför kameran. */
export function Isbana({ bend, spar, ...vy }: Vy & { bend: (u: number) => number, spar: number }) {
  const yta = (fran: number, till: number) => punkter([...linje(vy, bend, fran), ...linje(vy, bend, till).reverse()])
  const kant = spar * 2
  return (
    <svg className="skridsko-spar-is" viewBox={RAM} preserveAspectRatio="none" aria-hidden="true">
      <linearGradient id="skridsko-is" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c3defa" /><stop offset=".5" stopColor="#7ea9e0" /><stop offset="1" stopColor="#a3c6ee" /></linearGradient>
      <polygon data-is="bana" className="is" points={yta(-kant, kant)} />
      {/* Snövallarna: form och mörk kant, så att banan syns även utan färg. */}
      {[-1, 1].map(sida => <polygon key={sida} className="vall" points={yta(sida * kant, sida * (kant + .13))} />)}
      {[0, 1, 2, 3, 4].map(k => <polyline key={k} data-spar={k} points={punkter(linje(vy, bend, (k - 2) * spar))} />)}
    </svg>
  )
}
