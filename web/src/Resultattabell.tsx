import type { CSSProperties, ReactNode } from 'react'
import type { ElfProfile } from '@tomteland/shared'
import { ElfPortrait } from './ElfPortrait'
import './resultat.css'

export type Resultatrad = { seat: number, points: number, place?: number, detail?: ReactNode }
export type Resultatprofiler = Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo' | 'playerName'>[]

/**
 * Den enda resultattabellen, för alla minispel, även framtida (#1101, ägaren 2026-12-28): Plats, Spelare och Poäng.
 * `points` är bara det spelaren kammade hem i minispelet, aldrig en totalsumma. Det som hör till minispelet
 * (tid, röster, lösta ord) står under namnet i `detail`. Saknas plats räknas den ur poängen.
 */
export function Resultattabell({ rows, names, profiles = [] }: { rows: Resultatrad[], names?: string[], profiles?: Resultatprofiler }) {
  const placed = rows.every(row => row.place !== undefined)
  const sorted = [...rows].sort((a, b) => placed ? a.place! - b.place! : b.points - a.points)
  const place = (row: Resultatrad) => placed ? row.place : 1 + rows.filter(other => other.points > row.points).length
  // Högst åtta rader per spalt och högst fyra spalter, så att alla 30 ryms på TV:n. Spalterna läses uppifrån och ned.
  const columns = Math.ceil(sorted.length / 8)
  const size = Math.ceil(sorted.length / columns)
  return (
    <div className={sorted.length > 16 ? 'resultattabell tät' : 'resultattabell'} style={{ '--rader': size } as CSSProperties}>
      {Array.from({ length: columns }, (_, column) => (
        <table key={column}>
          <caption className="bara-upplast">Resultat{columns > 1 && `, del ${column + 1} av ${columns}`}</caption>
          <thead>
            <tr><th scope="col">Plats</th><th scope="col">Spelare</th><th scope="col">Poäng</th></tr>
          </thead>
          <tbody>
            {sorted.slice(column * size, (column + 1) * size).map((row, index) => {
              const elf = profiles.find(profile => profile.seat === row.seat)
              return (
                // Färgen skiljer raderna åt, men platsen, ansiktet och namnet gör det också.
                <tr key={row.seat} data-seat={row.seat} data-farg={(column * size + index) % 6}>
                  <td>{place(row)}</td>
                  <th scope="row">
                    <span className="resultat-ansikte" aria-hidden="true">{elf && <ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} view="head" />}</span>
                    <span className="resultat-namn">
                      {elf?.playerName && <span>{elf.playerName} </span>}
                      <b>{names?.[row.seat - 1] ?? 'Nisse ' + row.seat}</b>
                      {row.detail && <small> {row.detail}</small>}
                    </span>
                  </th>
                  <td>+{row.points}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      ))}
    </div>
  )
}
