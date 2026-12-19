import { useState } from 'react'
import { spelbok } from './spelbok'
import './spelbok.css'

// Spelbok för ledtrådar mellan rundorna. Texten ligger bara i den här telefonen.
export function Spelbok({ rum }: { rum: string }) {
  const bok = spelbok(localStorage, rum)
  const [open, setOpen] = useState(false)
  const [text, setText] = useState(() => bok.las())
  return (
    <div className="spelbok">
      <button className="spelbok-knapp" aria-expanded={open} onClick={() => setOpen(!open)}>📖 Spelbok</button>
      {open && (
        <label>
          <small>Bara i din telefon</small>
          <textarea aria-label="Mina anteckningar" value={text} rows={6} placeholder="Skriv ledtrådar här"
            onChange={event => { setText(event.target.value); bok.skriv(event.target.value) }} />
        </label>
      )}
    </div>
  )
}
