import { Vantevy } from './Vantevy'
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import type { Advantage, GameView } from '@tomteland/shared'
import { Bild } from './Bild'
import { NAMES } from './Fordelar'
import { ReadAloud } from './ReadAloud'
import { TidKvar } from './TidKvar'
import { Avstar } from './Symboler'
import './auktion.css'

type Auction = NonNullable<GameView['auction']>
type Kind = Advantage['kind']

// De fem podierna i bakgrundsbilden, i bildens egna punkter (1672 × 941): ringens mitt, podiets bredd och fot, och sakens storlek.
const PODIER = [
  { x: 536, y: 477, bredd: 123, fot: 583, sak: 100 },
  { x: 686, y: 537, bredd: 161, fot: 693, sak: 134 },
  { x: 874, y: 631, bredd: 225, fot: 838, sak: 180 },
  { x: 1060, y: 537, bredd: 161, fot: 693, sak: 134 },
  { x: 1201, y: 477, bredd: 123, fot: 583, sak: 100 }
]
// Genomskinlig luft under föremålet i varje bildfil, så att det vilar på ringen.
const LUFT: Record<Kind, number> = { reveal: .043, peek: .094, pass: .036, hacker: .026, point: .026 }
const FYLLS = [[], [3], [2, 3], [2, 3, 4], [1, 2, 3, 4], [1, 2, 3, 4, 5]]
/** Vilka podier som får en sak, från vänster. Mitten fylls först. Fler saker än podier ger en vanlig rad. */
export const podier = (antal: number) => FYLLS[antal] ?? []

function plats(kind: Kind, index: number, antal: number) {
  const nr = podier(antal)[index]
  if (!nr) return {}
  const p = PODIER[nr - 1]!
  return { 'data-podie': nr, style: { '--x': p.x, '--y': p.y, '--bredd': p.bredd, '--fot': p.fot, '--sak': p.sak, '--luft': LUFT[kind] } as CSSProperties }
}

// Servern äger tiden; här räknas bara visningen ned (#492).
function Kvar({ remaining }: { remaining: number }) {
  const [seconds, setSeconds] = useState(Math.ceil(remaining / 1000))
  useEffect(() => {
    const end = Date.now() + remaining
    const update = () => setSeconds(Math.max(0, Math.ceil((end - Date.now()) / 1000)))
    update()
    const timer = window.setInterval(update, 200)
    return () => window.clearInterval(timer)
  }, [remaining])
  return <TidKvar seconds={seconds} />
}

// Vad saken är: bild, kort text och en ljudknapp när TV:n har berättat klart (#1074).
function Om({ kind, about, heard }: { kind: Kind, about?: string, heard: boolean }) {
  return (
    <div className="auktion-om">
      {about && <p>{about}</p>}
      {heard && <ReadAloud key={kind} clip={'fordel-' + kind} shared />}
    </div>
  )
}

// Budet på den sak man har klickat på (#1074).
// `children` är Avstå, som står på samma rad som budet så att allt ryms på en liten skärm.
export function Budval({ kind, about, balance, heard, bid, children }: { kind: Kind, about?: string, balance: number, heard: boolean, bid: (amount: number) => void, children?: ReactNode }) {
  const [amount, setAmount] = useState(1)
  return (
    <form className="auktion-budval" aria-label={NAMES[kind]} onSubmit={event => {
      event.preventDefault()
      if (amount >= 1 && amount <= balance) bid(amount)
    }}>
      <Om kind={kind} about={about} heard={heard} />
      {balance < 1 && <p role="status">Du har inte råd att bjuda</p>}
      <div className="auktion-lagg">
        {children}
        {balance >= 1 && <>
          <label>Bud <input type="number" min={1} max={balance} value={amount} onChange={event => setAmount(Number(event.target.value))} /></label>
          <button className="nasta">Bjud</button>
        </>}
      </div>
    </form>
  )
}

// Den öppna budgivningen: bara på saken man bjöd dolt på, och bara när någon annan leder.
function Hoj({ kind, about, heard, war, balance, raise }: { kind: Kind, about?: string, heard: boolean, war: NonNullable<NonNullable<Auction['me']>['war']>, balance: number, raise: (amount: number) => void }) {
  const [amount, setAmount] = useState('')
  const { high, leading, remaining } = war
  const min = high + 1
  const can = !leading && remaining !== undefined && balance >= min
  return (
    <Mobil className="auktion-hoj">
      <div className="auktion-sak" style={{ '--luft': LUFT[kind] } as CSSProperties}><Bild name={kind} /></div>
      <Om kind={kind} about={about} heard={heard} />
      <p role="status">{`Högsta budet på ${NAMES[kind]}: ${high}`}</p>
      {remaining === undefined
        ? <p role="status">{leading ? `Du vann för ${high}` : 'Såld till någon annan'}</p>
        : <p><Kvar remaining={remaining} /></p>}
      {remaining !== undefined && leading && <p role="status">Du leder</p>}
      {remaining !== undefined && !leading && !can && <p role="status">Du har inte råd att höja</p>}
      {can && <>
        <div className="auktion-val" role="group" aria-label="Höj">
          {[1, 10].map(step => <button key={step} type="button" disabled={high + step > balance} onClick={() => raise(high + step)} className="saker-mynt">{`+${step}`}</button>)}
        </div>
        <form onSubmit={event => {
          event.preventDefault()
          const own = Number(amount)
          if (Number.isInteger(own) && own >= min && own <= balance) raise(own)
        }}>
          <label>Egen summa <input type="number" min={min} max={balance} value={amount} onChange={event => setAmount(event.target.value)} /></label>
          {amount !== '' && <button className="nasta">Höj</button>}
        </form>
      </>}
    </Mobil>
  )
}

// Momentets namn står överst i alla auktionens lägen (#1283).
function Mobil({ className = '', children }: { className?: string, children: ReactNode }) {
  return (
    <div className={`auktion auktion-mobil ${className} moment`}>
      <h2>Nisseauktion</h2>
      {children}
    </div>
  )
}

// Mobilen: man klickar på en sak och bjuder dolt på den, eller avstår (#1074). Sedan kan de som bjöd höja på sin sak (#492).
export function AuktionMobil({ auction, heard = true, send, pass, raise }: { auction: Auction, heard?: boolean, send: (kind: Kind, amount: number) => void, pass: () => void, raise: (amount: number) => void }) {
  const [choice, setChoice] = useState<Kind>()
  // Samma tryck får inte ge två bud. Servern tar bara emot det första, men knappen ska också låsa sig direkt.
  const [sent, setSent] = useState(false)
  const me = auction.me
  if (!me) return <p role="status">Titta på TV:n.</p>
  if (me.war && me.bid) return <Hoj kind={me.bid.kind} about={auction.about?.[me.bid.kind]} heard={heard} war={me.war} balance={me.balance} raise={raise} />
  if (me.bid) return <Mobil><Vantevy detalj={`Ditt bud: ${NAMES[me.bid.kind]}, ${me.bid.amount}`} /></Mobil>
  if (me.passed) return <Mobil><Vantevy skickat="Du avstod" /></Mobil>
  if (sent) return <Mobil><Vantevy /></Mobil>
  const avsta = <button type="button" onClick={() => { setSent(true); pass() }}><Avstar />Avstå</button>
  return (
    <Mobil>
      <div role="group" aria-label="Välj en sak" className="auktion-val auktion-bilder" data-scen={podier(auction.items.length).length > 0 || undefined}>
        {auction.items.map((kind, index) => (
          <button key={kind} type="button" aria-pressed={choice === kind} onClick={() => setChoice(kind)} {...plats(kind, index, auction.items.length)}>
            <Bild name={kind} /><span>{NAMES[kind]}</span>
          </button>
        ))}
      </div>
      {choice
        ? <Budval kind={choice} about={auction.about?.[choice]} balance={me.balance} heard={heard} bid={amount => {
            if (sent) return
            setSent(true)
            send(choice, amount)
          }}>{avsta}</Budval>
        : <div className="auktion-lagg">{avsta}</div>}
    </Mobil>
  )
}

// TV:n: vilka som har agerat syns under budgivningen. Buden visas först när alla är klara, och då med vem som vann.
export function AuktionTv({ auction, names }: { auction: Auction, names: string[] }) {
  const acted = auction.acted.map(seat => names[seat - 1]).filter(Boolean)
  return (
    <section className="auktion auktion-tv moment" aria-labelledby="auktion-rubrik">
      <h2 id="auktion-rubrik">Nisseauktion</h2>
      <ul className="auktion-saker" aria-label="Fördelarna" data-scen={podier(auction.items.length).length > 0 || undefined}>
        {auction.items.map((kind, index) => <li key={kind} {...plats(kind, index, auction.items.length)}><Bild name={kind} /><span>{NAMES[kind]}</span></li>)}
      </ul>
      {auction.war && !auction.results ? (
        <ul className="auktion-bud" aria-label="Budgivningen">
          {auction.war.map(sale => (
            <li key={sale.kind} data-won={sale.remaining === undefined}>
              <Bild name={sale.kind} /><span>{NAMES[sale.kind]}</span>
              {sale.remaining === undefined
                ? <span>{`Såld till ${names[sale.seat - 1]} för ${sale.amount}`}</span>
                : <><span>{`${names[sale.seat - 1]} leder med ${sale.amount}`}</span><Kvar remaining={sale.remaining} /></>}
            </li>
          ))}
        </ul>
      ) : auction.results ? (
        <ul className="auktion-bud" aria-label="Buden">
          {auction.results.map(result => (
            <li key={result.seat + result.kind} data-won={result.won}>
              <span>{names[result.seat - 1]}</span>
              <span>{`${NAMES[result.kind]}: ${result.won ? 'vann för' : 'förlorade med'} ${result.amount}`}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {!auction.results && !auction.war && acted.length > 0 && <p className="auktion-klara" aria-live="polite">{acted.join(', ')}</p>}
    </section>
  )
}
