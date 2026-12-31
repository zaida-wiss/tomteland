import { useState, type ReactNode } from 'react'
import { ElfPortrait } from './ElfPortrait'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { elfName, type Val } from './gissningstext'
import { caption, Picture, Valslista, type Rad } from './Valslista'
import './gissning.css'

export type Profiles = Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo'>[]

type Options = NonNullable<GameView['guess']>['options']

type Props = {
  options: Options
  val: Val
  change: (val: Val) => void
  profiles: Profiles
  nissar?: GameView['nissar']
  label?: string
  /** Knapparna under valen. De göms medan en lista är öppen. */
  children: ReactNode
}

type Field = 'culprit' | 'item' | 'place' | 'motive'

const labels: Record<Field, string> = { culprit: 'Misstänkt', item: 'Föremål', place: 'Plats', motive: 'Motiv' }
const order: Field[] = ['culprit', 'item', 'place', 'motive']

// De fyra valen i en gissning, lika för den tidiga gissningen och finalen. Varje val är en lista som scrollas neråt.
export function GissningsVal({ options, val, change, profiles, nissar, label, children }: Props) {
  const [field, setField] = useState<Field>()
  if (field) {
    return <div className="gissning-val">
      <Valslista label={'Välj ' + labels[field].toLowerCase()} rader={radsFor(field, options, profiles, nissar)}
        valt={valueOf(field, val)} close={value => {
          if (value !== undefined) change(withValue(val, field, value))
          setField(undefined)
        }} />
    </div>
  }
  return (
    <div className="gissning-val" role={label ? 'group' : undefined} aria-label={label}>
      {order.map(key => {
        const value = valueOf(key, val)
        const text = value === undefined ? labels[key] : shown(key, value, nissar)
        // Namnet måste innehålla det synliga ordet (WCAG 2.5.3).
        return <button key={key} type="button" className="valslista-start"
          aria-label={value === undefined ? labels[key] : `${labels[key]}: ${text}`} onClick={() => setField(key)}>
          <span className="valslista-bild" aria-hidden="true">{startBild(key, value, profiles)}</span>
          <span>{text}</span>
          <span aria-hidden="true">›</span>
        </button>
      })}
      {children}
    </div>
  )
}

function valueOf(field: Field, val: Val): string | undefined {
  const value = val[field]
  return value === undefined || value === null ? undefined : String(value)
}

function withValue(val: Val, field: Field, value: string): Val {
  return { ...val, [field]: value }
}

function shown(field: Field, value: string, nissar?: GameView['nissar']) {
  if (field === 'culprit') return elfName(value, nissar)
  if (field === 'item') return value
  return caption(value)
}

function startBild(field: Field, value: string | undefined, profiles: Profiles): ReactNode {
  if (field === 'culprit') {
    if (value === undefined) return '🕵️'
    // En spelad nisse har spelarens foto.
    return <ElfPortrait {...profiles.find(p => p.id === value)} id={value} view="head" />
  }
  if (field === 'item') return '🎁'
  if (value !== undefined) return <Picture value={value} />
  return field === 'place' ? '⌖' : '?'
}

function radsFor(field: Field, options: Options, profiles: Profiles, nissar?: GameView['nissar']): Rad[] {
  if (field === 'culprit') return options.culprit.map(id => ({
    value: id, namn: elfName(id, nissar), bild: startBild(field, id, profiles)
  }))
  if (field === 'item') return options.item.map(item => ({ value: item, namn: item, bild: '🎁' }))
  return options[field].map(value => ({ value, namn: caption(value), bild: <Picture value={value} /> }))
}
