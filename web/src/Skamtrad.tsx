import { useEffect, useState } from 'react'
import './narrator.css'

// Raden står kvar en stund efter att berättaren tystnat, så att den hinner läsas.
const KVAR = 4000

// Berättarens skämt eller tips (#1108, #1115): en liten textrad i kanten, som inte stör spelet.
export function Skamtrad({ text, who, hidden }: { text?: string, who?: string, hidden?: boolean }) {
  const line = text ? (who ? `${who}: ${text}` : text) : ''
  const [last, setLast] = useState(line)
  useEffect(() => {
    if (line) { setLast(line); return }
    const timer = window.setTimeout(() => setLast(''), KVAR)
    return () => window.clearTimeout(timer)
  }, [line])
  useEffect(() => { if (hidden) setLast('') }, [hidden])
  const shown = hidden ? '' : line || last
  return shown ? <p className="skamtrad" aria-live="polite"><span>{shown}</span></p> : null
}
