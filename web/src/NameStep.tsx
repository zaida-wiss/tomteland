import { useRef, useState } from 'react'
import type { Level } from '@tomteland/shared'
import { LevelChoice } from './LevelChoice'

/** Vad som saknas innan man kan gå vidare till lobbyn. */
export function missingIn(name: string, level?: Level) {
  return { name: !name.trim(), level: !level }
}

// Klar är grå tills allt är ifyllt, men går att trycka på (aria-disabled). Saknas något stannar man kvar, och först då lyser det med grön kant och kort text (#544).
export function NameStep({ name = '', done }: { name?: string, done: (name: string, level: Level) => void }) {
  const [text, setText] = useState(name)
  const [level, setLevel] = useState<Level>()
  const [tried, setTried] = useState(false)
  const field = useRef<HTMLInputElement>(null)
  const missing = missingIn(text, level)
  const shown = { name: tried && missing.name, level: tried && missing.level }
  return (
    <form className="join-step" role="dialog" aria-label="Ditt namn"
      onSubmit={event => {
        event.preventDefault()
        setTried(true)
        if (level && !missing.name) done(text, level)
        else if (missing.name) field.current?.focus()
      }}>
      <div className="name-field">
        <input ref={field} value={text} maxLength={20} placeholder="Ditt namn" aria-label="Ditt namn" autoComplete="given-name" autoFocus
          aria-invalid={shown.name} aria-describedby={shown.name ? 'name-missing' : undefined}
          onChange={event => setText(event.target.value)} />
      </div>
      <LevelChoice level={level} choose={setLevel} missing={shown.level} />
      <div role="alert">
        {shown.name && <p id="name-missing">✏️ Skriv ditt namn</p>}
        {shown.level && <p id="level-missing">👆 Välj Vuxen eller Barn</p>}
      </div>
      <button className="nasta" aria-disabled={missing.name || missing.level}>Klar</button>
    </form>
  )
}
