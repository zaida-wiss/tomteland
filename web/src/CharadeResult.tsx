import type { CSSProperties } from 'react'
import type { ElfProfile } from '@tomteland/shared'
import { ElfPortrait } from './ElfPortrait'
import './resultat.css'

type Props = {
  seats: number[], nisse: (seat: number) => string, detail: (seat: number) => string
  profiles?: Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo' | 'playerName'>[]
}

/** De som har gissat rätt, i den ordning de tryckte: samma lodräta lista som resultatlistan (#974). */
export function CharadeResult({ seats, nisse, detail, profiles = [] }: Props) {
  return (
    <div className={seats.length > 16 ? 'resultat tät' : 'resultat'}>
      <ol aria-label="Rätt gissat" style={{ '--rader': Math.ceil(seats.length / Math.ceil(seats.length / 8)) } as CSSProperties}>
        {seats.map(seat => {
          const elf = profiles.find(profile => profile.seat === seat)
          return (
            <li key={seat}>
              <span className="resultat-ansikte" aria-hidden="true">{elf && <ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} view="head" />}</span>
              <span className="resultat-namn">
                {elf?.playerName && <span className="namn-eget">{elf.playerName} </span>}
                <span><b>{nisse(seat)}</b> {detail(seat)}</span>
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
