import type { ElfProfile, GameView } from '@tomteland/shared'
import { NAMES } from './Fordelar'
import { Resultattabell } from './Resultattabell'
import './resultat.css'

// Resultatet har en egen skärm efter varje minispel (#760). Listan visas bara på TV:n, mobilen har det egna (#981).
export function Resultat({ result, names, profiles = [], tv, seat }: { tv: boolean, seat?: number, result: NonNullable<GameView['result']>, names?: string[], profiles?: Pick<ElfProfile, 'id' | 'seat' | 'face' | 'photo' | 'playerName'>[] }) {
  const name = (seat: number) => names?.[seat - 1] ?? 'Nisse ' + seat
  if (!tv) {
    const own = result.rows.find(row => row.seat === seat)
    return (
      <div className="resultat" role="region" aria-label="Resultat och poäng">
        {own && <p>Du fick +{own.earned}</p>}
        <p>Titta på TV:n.</p>
      </div>
    )
  }
  return (
    <div className={result.rows.length > 16 ? 'resultat tät' : 'resultat'} role="region" aria-label="Resultat och poäng">
      <h3>Resultat och poäng</h3>
      {/* Bara det man kammade hem i minispelet, ingen totalsumma (#1101). */}
      <Resultattabell rows={result.rows.map(row => ({ seat: row.seat, points: row.earned }))} names={names} profiles={profiles} />
      {!!result.advantages?.length && <p>Använda fördelar: {result.advantages.map(used => `${name(used.seat)} (${NAMES[used.kind]})`).join(', ')}</p>}
      {result.calls && <p>{result.calls.length
        ? 'Nissesamtal: ' + result.calls.map(name).join(', ')
        : 'Inga nissesamtal köptes'}</p>}
      {/* Spelspecen säger TV:n, och på en liten mobil får raden inte plats. */}
      {result.missions !== undefined && <p className="resultat-uppdrag">Köpta uppdrag: {result.missions}</p>}
    </div>
  )
}
