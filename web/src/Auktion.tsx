import { useState } from 'react'
import type { Advantage, GameView } from '@tomteland/shared'
import { Icon } from './Icon'
import { NAMES } from './Fordelar'
import './auktion.css'

type Auction = NonNullable<GameView['auction']>
type Kind = Advantage['kind']

// Mobilen: ett dolt bud på en sak, eller att man avstår. Efter det finns inga fler val.
export function AuktionMobil({ auction, send, pass }: { auction: Auction, send: (kind: Kind, amount: number) => void, pass: () => void }) {
  const [choice, setChoice] = useState<Kind>()
  const [amount, setAmount] = useState(1)
  // Samma tryck får inte ge två bud. Servern tar bara emot det första, men knappen ska också låsa sig direkt.
  const [sent, setSent] = useState(false)
  const me = auction.me
  if (!me) return <p role="status">Titta på TV:n.</p>
  if (me.bid) {
    return <div className="auktion auktion-mobil">
      <p role="status">{`Ditt bud: ${NAMES[me.bid.kind]}, ${me.bid.amount}`}</p>
      <p role="status" className="auktion-vantar"><span aria-hidden="true">⌛</span> Väntar på de andra</p>
    </div>
  }
  if (me.passed) return <div className="auktion auktion-mobil"><p role="status">Du avstod</p><p role="status" className="auktion-vantar"><span aria-hidden="true">⌛</span> Väntar på de andra</p></div>
  if (sent) return <div className="auktion auktion-mobil"><p role="status" className="auktion-vantar"><span aria-hidden="true">⌛</span> Väntar på de andra</p></div>
  const canBid = me.balance >= 1
  return (
    <form className="auktion auktion-mobil" onSubmit={event => {
      event.preventDefault()
      if (!choice || sent || amount < 1 || amount > me.balance) return
      setSent(true)
      send(choice, amount)
    }}>
      <p>{`Du har ${me.balance} tomtepengar`}</p>
      <div role="group" aria-label="Välj en sak" className="auktion-val">
        {auction.items.map(kind => (
          <button key={kind} type="button" aria-pressed={choice === kind} disabled={!canBid} onClick={() => setChoice(kind)}>
            <Icon name={kind} />{NAMES[kind]}
          </button>
        ))}
      </div>
      {canBid && <label>Bud <input type="number" min={1} max={me.balance} value={amount} onChange={event => setAmount(Number(event.target.value))} /></label>}
      <div className="actions">
        {canBid && <button className="nasta" disabled={!choice}>Bjud</button>}
        <button type="button" disabled={sent} onClick={() => { setSent(true); pass() }}>Avstå</button>
      </div>
    </form>
  )
}

// TV:n: vilka som har agerat syns under budgivningen. Buden visas först när alla är klara, och då med vem som vann.
export function AuktionTv({ auction, names }: { auction: Auction, names: string[] }) {
  const acted = auction.acted.map(seat => names[seat - 1]).filter(Boolean)
  return (
    <section className="auktion auktion-tv" aria-labelledby="auktion-rubrik">
      <h2 id="auktion-rubrik">Nisseauktion</h2>
      <ul className="auktion-saker">
        {auction.items.map(kind => <li key={kind}><Icon name={kind} />{NAMES[kind]}</li>)}
      </ul>
      {auction.results ? (
        <ul className="auktion-bud" aria-label="Buden">
          {auction.results.map(result => (
            <li key={result.seat + result.kind} data-won={result.won}>
              <span>{names[result.seat - 1]}</span>
              <span>{`${NAMES[result.kind]}: ${result.won ? 'vann för' : 'förlorade med'} ${result.amount}`}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p aria-live="polite">{`${auction.acted.length} av ${names.length} har bjudit eller avstått`}</p>
      )}
      {!auction.results && acted.length > 0 && <p className="auktion-klara">{acted.join(', ')}</p>}
    </section>
  )
}
