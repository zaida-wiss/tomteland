import { useEffect, useState } from 'react'
import type { GameView, ElfProfile } from '@tomteland/shared'
import { ElfPortrait } from './ElfPortrait'
import './cast.css'

const STEP = 3500

// Enkla ritade bybor tills riktiga bilder finns. Byt ut mot bilder per bybo när de skickats in.
const looks: Record<string, { hatt: string, rock: string, sak: string }> = {
  bagaren: { hatt: '#f4f0e6', rock: '#d9a066', sak: '🥖' },
  postbudet: { hatt: '#3a5f86', rock: '#c8453f', sak: '✉️' },
  snickaren: { hatt: '#8a5a2b', rock: '#5f8a4a', sak: '🔨' }
}
const standard = { hatt: '#7a6aa8', rock: '#4a6fa5', sak: '🏠' }

export function Bybo({ namn }: { namn: string }) {
  const look = looks[namn] ?? standard
  return (
    <svg className="bybo" viewBox="0 0 120 150" role="img" aria-label={namn} data-bybo={namn}>
      <path d="M18 148Q22 96 60 98Q98 96 102 148Z" fill={look.rock} />
      <ellipse cx="60" cy="72" rx="29" ry="31" fill="#f0c19a" stroke="#9d5f3d" strokeWidth="1.5" />
      <path d="M28 58Q60 14 92 58Q60 46 28 58Z" fill={look.hatt} />
      <ellipse cx="48" cy="72" rx="4" ry="5" fill="#1b1b24" />
      <ellipse cx="72" cy="72" rx="4" ry="5" fill="#1b1b24" />
      <path d="M50 90Q60 98 70 90" stroke="#6a2a2a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <text x="96" y="140" fontSize="30" textAnchor="middle">{look.sak}</text>
    </svg>
  )
}

const title = (text: string) => text[0].toUpperCase() + text.slice(1)

type Props = {
  cast: NonNullable<GameView['cast']>, names?: string[],
  profiles: Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo'>[], onDone: () => void
}

// Presenterar alla nissar och alla bybor, en i taget. onDone anropas när den sista visats.
export function Cast({ cast, names, profiles, onDone }: Props) {
  const total = cast.nissar.length + cast.byborna.length
  const [step, setStep] = useState(0)
  useEffect(() => {
    const timer = window.setTimeout(() => step + 1 >= total ? onDone() : setStep(step + 1), STEP)
    return () => window.clearTimeout(timer)
  }, [step, total, onDone])
  const nisse = cast.nissar[step]
  const bybo = nisse ? undefined : cast.byborna[step - cast.nissar.length]
  const name = (seat: number) => names?.[seat - 1] ?? 'Nisse ' + seat
  return (
    <div className="cast" aria-live="polite" data-step={step}>
      <small>{nisse ? 'Nissarna' : 'Byborna'}</small>
      {nisse ? (
        <figure key={'n' + step}>
          {(() => {
            const elf = profiles.find(p => p.seat === nisse.seat)
            return elf && <ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} view="full" />
          })()}
          <figcaption><strong>{name(nisse.seat)}</strong> {nisse.relation}.</figcaption>
        </figure>
      ) : bybo && (
        <figure key={'b' + step}>
          <Bybo namn={bybo} />
          <figcaption><strong>{title(bybo)}</strong></figcaption>
        </figure>
      )}
    </div>
  )
}
