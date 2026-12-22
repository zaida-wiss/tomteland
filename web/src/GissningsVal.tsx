import { useState, type ReactNode } from 'react'
import { ElfPortrait } from './ElfPortrait'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { nisseName, type Val } from './gissningstext'
import { Bildval, caption, Picture } from './Bildval'
import './gissning.css'

export type Profiles = Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo'>[]

type Props = {
  options: NonNullable<GameView['guess']>['options']
  val: Val
  change: (val: Val) => void
  profiles: Profiles
  names?: string[]
  label?: string
  /** Knapparna under valen. De göms medan ett bildval är öppet. */
  children: ReactNode
}

const labels = { place: 'Plats', motive: 'Motiv' }

// De fyra valen i en gissning, lika för den tidiga gissningen och finalen.
export function GissningsVal({ options, val, change, profiles, names, label, children }: Props) {
  const [field, setField] = useState<keyof typeof labels>()
  const selected = profiles.find(profile => profile.seat === val.culprit)
  if (field) return <div className="gissning-val">
    <Bildval label={labels[field]} options={options[field]} selected={val[field]} close={value => {
      if (value) change({ ...val, [field]: value })
      setField(undefined)
    }} />
  </div>
  return (
    <div className="gissning-val" role={label ? 'group' : undefined} aria-label={label}>
      <label>
        <span aria-hidden="true">{selected ? <ElfPortrait {...selected} /> : '🕵️'}</span>
        <select aria-label="Skyldig" value={val.culprit ?? ''} onChange={event => change({ ...val, culprit: Number(event.target.value) })}>
          <option value="" disabled>Skyldig</option>
          {options.culprit.map(seat => <option key={seat} value={seat}>{nisseName(seat, names)}</option>)}
        </select>
      </label>
      <label>
        <span aria-hidden="true">🎁</span>
        <select aria-label="Föremål" value={val.item ?? ''} onChange={event => change({ ...val, item: event.target.value })}>
          <option value="" disabled>Föremål</option>
          {options.item.map(option => <option key={option}>{option}</option>)}
        </select>
      </label>
      {(['place', 'motive'] as const).map(key => {
        const value = val[key]
        // Namnet måste innehålla det synliga ordet (WCAG 2.5.3).
        return <button key={key} className="bildval-start" aria-label={value ? `${labels[key]}: ${caption(value)}` : labels[key]}
          onClick={() => setField(key)}>
          <span aria-hidden="true">{value ? <Picture value={value}/> : key === 'place' ? '⌖' : '?'}</span>
          <span>{value ? caption(value) : labels[key]}</span>
          <span aria-hidden="true">›</span>
        </button>
      })}
      {children}
    </div>
  )
}
