import { useEffect, useState, type ReactNode } from 'react'
import type { GameView } from '@tomteland/shared'
import { NAMES } from './Fordelar'
import './resultat.css'

// TV:n rymmer inte minispelets utfall och poängen samtidigt. Utfallet visas först, sedan tar poängen över en gång.
export function usePoangvy(over: boolean, delay: number) {
  const [visa, setVisa] = useState(false)
  useEffect(() => {
    setVisa(false)
    if (!over) return
    const timer = window.setTimeout(() => setVisa(true), delay)
    return () => window.clearTimeout(timer)
  }, [over, delay])
  return over && visa
}

// Bara TV:n döljer minispelet. Mobilen får inget extra lager, så att dess layout är orörd.
export function Minispelvy({ tv, hidden, children }: { tv: boolean, hidden: boolean, children: ReactNode }) {
  return tv ? <div className="minispelvy" hidden={hidden}>{children}</div> : <>{children}</>
}

// Samma vy på TV och mobil, när en runda eller ett minispel är slut (#760).
export function Resultat({ result, names }: { result: NonNullable<GameView['result']>, names?: string[] }) {
  const name = (seat: number) => names?.[seat - 1] ?? 'Nisse ' + seat
  const rows = [...result.rows].sort((a, b) => b.earned - a.earned || b.total - a.total)
  return (
    <div className="resultat" role="region" aria-label="Resultat och poäng">
      <h3>Resultat och poäng</h3>
      <ol>
        {rows.map(row => <li key={row.seat}><b>{name(row.seat)}</b> +{row.earned} · totalt {row.total}</li>)}
      </ol>
      {result.advantages && <p>{result.advantages.length
        ? 'Använda fördelar: ' + result.advantages.map(used => `${name(used.seat)} (${NAMES[used.kind]})`).join(', ')
        : 'Inga fördelar användes'}</p>}
      {result.calls && <p>{result.calls.length
        ? 'Nissesamtal: ' + result.calls.map(name).join(', ')
        : 'Inga nissesamtal köptes'}</p>}
      {/* Spelspecen säger TV:n, och på en liten mobil får raden inte plats. */}
      {result.missions !== undefined && <p className="resultat-uppdrag">Köpta uppdrag: {result.missions}</p>}
    </div>
  )
}
