import { useEffect, useRef, useState } from 'react'
import { ElfPortrait } from './ElfPortrait'
import './elf-picker.css'

export type Choice = { seat: number, name: string, id?: string, face?: 'smile', photo?: string }

// Sant när listan har mer att skrolla till nedanför.
export function hasMoreBelow({ scrollTop, clientHeight, scrollHeight }: { scrollTop: number, clientHeight: number, scrollHeight: number }) {
  return scrollTop + clientHeight < scrollHeight - 4
}

type Props = {
  label: string, choices: Choice[], selected?: number,
  describe?: (name: string) => string, onPick: (seat: number) => void,
}

// Gemensam väljare för spelare på mobilen: tre i bredd, skrollar nedåt. Visar bara ansikte och namn.
export function ElfPicker({ label, choices, selected, describe = name => name, onPick }: Props) {
  const list = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState(false)
  function check() {
    const el = list.current
    setMore(!!el && hasMoreBelow({ scrollTop: el.scrollTop, clientHeight: el.clientHeight, scrollHeight: el.scrollHeight }))
  }
  useEffect(check, [choices.length])
  return (
    <div className="elf-picker-wrap">
      <div className="elf-picker" role="group" aria-label={label} ref={list} onScroll={check}>
        {choices.map(choice => {
          const picked = choice.seat === selected
          return (
            <button key={choice.seat} type="button" className={'elf-picker-ruta' + (picked ? ' valt' : '')}
              aria-label={describe(choice.name)} aria-pressed={picked} onClick={() => onPick(choice.seat)}>
              {choice.id && <ElfPortrait id={choice.id} face={choice.face} photo={choice.photo} />}
              <span className="elf-picker-namn">{choice.name}</span>
              {picked && <span className="elf-picker-bock" aria-hidden="true">✓</span>}
            </button>
          )
        })}
      </div>
      {more && <span className="elf-picker-mer" aria-hidden="true">⌄</span>}
    </div>
  )
}
