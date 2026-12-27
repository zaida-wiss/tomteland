import type { CSSProperties } from 'react'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { ElfPortrait } from './ElfPortrait'
import { NAMES } from './Fordelar'
import './resultat.css'

// Resultatet har en egen skärm efter varje minispel (#760). Listan visas bara på TV:n, mobilen har det egna (#981).
export function Resultat({ result, names, profiles = [], tv, seat }: { tv: boolean, seat?: number, result: NonNullable<GameView['result']>, names?: string[], profiles?: Pick<ElfProfile, 'id' | 'seat' | 'face' | 'photo' | 'playerName'>[] }) {
  const name = (seat: number) => names?.[seat - 1] ?? 'Nisse ' + seat
  if (!tv) {
    const own = result.rows.find(row => row.seat === seat)
    return (
      <div className="resultat" role="region" aria-label="Resultat och poäng">
        {own && <p>Du fick +{own.earned} · totalt {own.total}</p>}
        <p>Titta på TV:n.</p>
      </div>
    )
  }
  const rows = [...result.rows].sort((a, b) => b.earned - a.earned || b.total - a.total)
  // Högst åtta per kolumn, så att alla ryms på TV:n. Från 17 spelare tätare rader.
  return (
    <div className={rows.length > 16 ? 'resultat tät' : 'resultat'} role="region" aria-label="Resultat och poäng">
      <h3>Resultat och poäng</h3>
      {/* Lodrät lista. Kolumnerna läses uppifrån och ned. */}
      <ol style={{ '--rader': Math.ceil(rows.length / Math.ceil(rows.length / 8)) } as CSSProperties}>
        {rows.map(row => {
          const elf = profiles.find(profile => profile.seat === row.seat)
          return (
            <li key={row.seat}>
              <span className="resultat-ansikte" aria-hidden="true">{elf && <ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} view="head" />}</span>
              <span className="resultat-namn">
                {elf?.playerName && <span>{elf.playerName} </span>}
                <span><b>{name(row.seat)}</b> +{row.earned} · totalt {row.total}</span>
              </span>
            </li>
          )
        })}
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
