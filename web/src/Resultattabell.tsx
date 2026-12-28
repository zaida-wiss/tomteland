import { createContext, useContext } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import type { ElfProfile } from '@tomteland/shared'
import { ElfPortrait } from './ElfPortrait'
import { nisseIds } from './elfHole'
import { Avdelare, Klocka, Krans, Lager, Medalj } from './ResultatDekor'
import './resultat.css'

/** Platsen man är på. Sätts i main.tsx när spelet har platser (inte i Bara minispel). */
export const Plats = createContext<string | undefined>(undefined)

export type Resultatrad = { seat: number, points: number, place?: number, detail?: ReactNode, clock?: boolean }
export type Resultatprofiler = (Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo' | 'playerName'> & { name?: string })[]

/** Antal kort per rad (ägaren 2026-12-28: ”flex på cardesen … så alla syns, oavsett om det är 2 eller 30 spelare”). */
const perRow = (count: number) => count <= 3 ? 1 : count <= 12 ? 2 : count <= 24 ? 3 : 4

/**
 * Den enda resultattabellen, för alla minispel, även framtida (#1101, #1103): ett kort per spelare med plats, spelare
 * och poäng. `points` är bara det spelaren kammade hem i minispelet, aldrig en totalsumma. Det som hör till minispelet
 * (tid, röster, lösta ord) står under namnet i `detail`, med en klocka om det är en tid (`clock`).
 * Saknas plats räknas den ur poängen.
 */
export function Resultattabell({ rows, names, profiles = [] }: { rows: Resultatrad[], names?: string[], profiles?: Resultatprofiler }) {
  const plats = useContext(Plats)
  const placed = rows.every(row => row.place !== undefined)
  const sorted = [...rows].sort((a, b) => placed ? a.place! - b.place! : b.points - a.points)
  const place = (row: Resultatrad) => placed ? row.place! : 1 + rows.filter(other => other.points > row.points).length
  const size = rows.length <= 4 ? 'stor' : rows.length <= 8 ? 'mellan' : 'tät'
  return (
    <div className={'resultattabell ' + size} style={{ '--kort': perRow(rows.length) } as CSSProperties} data-kort={perRow(rows.length)}>
      <Krans />
      {plats && <p className="resultat-plats">{plats}</p>}
      <h3 className="resultat-rubrik"><Lager /><span>Resultat</span><Lager /></h3>
      <Avdelare />
      {/* Rollerna behåller tabellen för skärmläsare när korten läggs ut med flex. */}
      <table role="table">
        <caption className="bara-upplast">Resultat</caption>
        <thead role="rowgroup" className={perRow(rows.length) > 1 ? 'bara-upplast' : undefined}>
          <tr role="row"><th scope="col"><span className="bara-upplast">Plats</span></th><th scope="col"><span className="bara-upplast">Spelare</span></th><th scope="col">Poäng</th></tr>
        </thead>
        <tbody role="rowgroup">
          {sorted.map(row => {
            const elf = profiles.find(profile => profile.seat === row.seat)
            const nisse = elf?.name ?? names?.[row.seat - 1] ?? 'Nisse ' + row.seat
            return (
              // Guld, silver och brons skiljer de tre första, men medaljens siffra säger platsen.
              <tr key={row.seat} data-seat={row.seat} data-place={Math.min(place(row), 4)} role="row">
                <td><Medalj place={place(row)} /></td>
                <th scope="row">
                  <span className="resultat-ansikte resultat-portratt" aria-hidden="true"><ElfPortrait id={elf?.id ?? nisseIds[(row.seat - 1) % nisseIds.length]} face={elf?.face} photo={elf?.photo} view="portratt" /></span>
                  <span className="resultat-namn">
                    {/* Spelarens eget namn är störst (ägaren 2026-12-28). Utan det står nissenamnet där. */}
                    <b>{elf?.playerName || nisse}</b>
                    {elf?.playerName && <span> ”{nisse}”</span>}
                    {row.detail && <small>{row.clock && <Klocka />} {row.detail}</small>}
                  </span>
                </th>
                <td>+{row.points}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
