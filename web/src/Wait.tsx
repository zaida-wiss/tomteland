import { useEffect, useState } from 'react'
import type { GameView } from '@tomteland/shared'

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
    <div className="gather wait">
      <h2>Detektivstugan</h2>
      <span role="timer">⌛ {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')} kvar</span>
    </div>
  )
}
