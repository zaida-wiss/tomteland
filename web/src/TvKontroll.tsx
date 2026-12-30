import { useState } from 'react'
import { Icon } from './Icon'
import './tvkontroll.css'

// TV-kontrollen (#1213): ikonen högst upp i mitten. Spelledaren väljer en spelare, vars mobil då styr skärmen,
// och kan alltid ta tillbaka den. TV:n har kvar sina egna val under tiden.
export function TvKontroll({ players, holder, hand }: { players: { seat: number, name: string }[], holder?: number, hand: (seat: number | null) => void }) {
  const [open, setOpen] = useState(false)
  const name = players.find(p => p.seat === holder)?.name
  const label = name ? `${name} styr TV:n. Ta tillbaka eller byt` : 'Lämna TV-kontrollen till en spelare'
  const choose = (seat: number | null) => { hand(seat); setOpen(false) }
  return (
    <div className="tv-kontroll" onKeyDown={event => { if (event.key === 'Escape') setOpen(false) }}>
      <button className="tv-kontroll-knapp" aria-label={label} title={label} aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="remote" />
        {name && <span>{name}</span>}
      </button>
      {open && (
        <div className="tv-kontroll-lista" role="group" aria-label="Vem ska styra TV:n?">
          {name && <button className="ta-tillbaka" onClick={() => choose(null)}><Icon name="back" /> Ta tillbaka</button>}
          {players.map(p => <button key={p.seat} aria-pressed={p.seat === holder} onClick={() => choose(p.seat)}>{p.seat === holder && '✓ '}{p.name}</button>)}
        </div>
      )}
    </div>
  )
}
