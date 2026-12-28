import { useState } from 'react'
import { alvar, alvFor } from './alvar'

/** Länken att skicka till dem som vill se TV:n på distans (#994). Alven följer med, så att alla hör samma berättare. */
export function watchLink(origin: string, invite: string, hostId: string) {
  return `${origin}/titta/${invite.split('/').pop()}?alv=${alvar.indexOf(alvFor(hostId))}`
}

// Ett tryck kopierar länken. TV:n lämnas aldrig av ett tryck (ett barn trycker på allt).
export function TittaLank({ href }: { href: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <a className="titta-lank" href={href} onClick={event => {
      event.preventDefault()
      const manual = () => { prompt('Kopiera länken och skicka den till dem som vill titta:', href) }
      if (!navigator.clipboard) return manual()
      navigator.clipboard.writeText(href).then(() => setCopied(true), manual)
    }}>
      {copied ? 'Länken är kopierad' : 'Titta på distans'}
    </a>
  )
}
