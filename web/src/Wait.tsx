import { useEffect, useState } from 'react'
import type { GameView } from '@tomteland/shared'
import { TidKvar } from './TidKvar'

// Detektivstugan (#1117): i dag de tre minuterna efter minispelet. Före det finns ingen väntetid (ägaren 2026-12-27). Servern äger tiden; här räknas bara visningen ned.
export function Wait({ wait }: { wait: NonNullable<GameView['wait']> }) {
  const [seconds, setSeconds] = useState(Math.ceil(wait.remaining / 1000))
  useEffect(() => {
    const end = Date.now() + wait.remaining
    function update() {
      setSeconds(Math.max(0, Math.ceil((end - Date.now()) / 1000)))
    }
    update()
    const timer = window.setInterval(update, 200)
    return () => window.clearInterval(timer)
  }, [wait.remaining])
  return (
    <div className="gather wait moment">
      <h2>Detektivstugan</h2>
      <TidKvar seconds={seconds} />
    </div>
  )
}
