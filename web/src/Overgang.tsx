import { useEffect, useRef, useState } from 'react'
import { overgangFor, type Overgang as Film } from './overgangsval'
import './overgang.css'

// Helskärmsfilm på TV:n där alven snurrar runt och blinkar åt spelarna. Tyst, blockerar inget och försvinner av sig själv.
export function Overgang({ fas }: { fas?: string }) {
  const forra = useRef<string | undefined>(undefined)
  const [spelas, setSpelas] = useState<{ film: Film, nr: number }>()
  const nr = useRef(0)
  useEffect(() => {
    const reducerad = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const film = reducerad ? undefined : overgangFor(forra.current, fas)
    if (film) setSpelas({ film, nr: ++nr.current })
    forra.current = fas
  }, [fas])
  useEffect(() => {
    if (!spelas) return
    const sakerhet = setTimeout(() => setSpelas(undefined), 7000)
    return () => clearTimeout(sakerhet)
  }, [spelas])
  if (!spelas) return null
  return (
    <video key={spelas.nr} className="overgang" aria-hidden="true" muted playsInline autoPlay
      onEnded={() => setSpelas(undefined)} onError={() => setSpelas(undefined)}>
      <source src={`/overgang/alv-${spelas.film}.webm`} type="video/webm" />
      <source src={`/overgang/alv-${spelas.film}.mp4`} type="video/mp4" />
    </video>
  )
}
