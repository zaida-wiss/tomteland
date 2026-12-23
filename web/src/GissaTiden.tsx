import { useEffect, useState } from 'react'
import type { GameView } from '@tomteland/shared'
import './gissatiden.css'

type Timing = NonNullable<GameView['timing']>

// Servern äger tiden. Här räknas bara visningen före start ned, aldrig tiden som ska gissas.
function useCountdown(remaining: number) {
  const [seconds, setSeconds] = useState(Math.ceil(remaining / 1000))
  useEffect(() => {
    const end = Date.now() + remaining
    const update = () => setSeconds(Math.max(1, Math.ceil((end - Date.now()) / 1000)))
    update()
    const timer = window.setInterval(update, 200)
    return () => window.clearInterval(timer)
  }, [remaining])
  return seconds
}

export function Countdown({ remaining }: { remaining: number }) {
  return <strong role="timer" className="countdown" aria-label="Nedräkning">{useCountdown(remaining)}</strong>
}

// TV:n: nedräkningen, sedan bara vilka som har stoppat, i ordning.
export function GissaTidenTv({ timing, names }: { timing: Timing, names?: string[] }) {
  return (
    <div className="gissatiden">
      <h2>Gissa tiden</h2>
      {timing.stage === 'countdown' ? (
        <>
          <p className="gissatiden-text">Vänd mobilen med baksidan uppåt.</p>
          <Countdown remaining={timing.countdown ?? 0} />
          <p>Tryck på Stopp när du tror att två minuter har gått.</p>
        </>
      ) : <p className="gissatiden-text">{timing.stage === 'done' ? 'Klart!' : 'Känn efter. Tryck på Stopp när du tror att två minuter har gått.'}</p>}
      {timing.stage !== 'countdown' && (
        <ol className="gissatiden-ordning" aria-label="Har stoppat" aria-live="polite">
          {timing.stopped.map(seat => <li key={seat}><span aria-hidden="true">✓</span> {names?.[seat - 1] ?? 'Nisse ' + seat}</li>)}
        </ol>
      )}
    </div>
  )
}

// Mobilen: en enda stor knapp. Inget här får avslöja hur lång tid som har gått.
export function GissaTidenMobil({ timing, stop }: { timing: Timing, stop: () => void }) {
  const { me, stage } = timing
  return (
    <div className="gissatiden">
      {!me ? <p role="status">Titta på TV:n.</p>
        : me.late ? <p role="status">Oj, gränsen är passerad med råge! Din tidsuppfattning tog visst en tupplur den här gången. Det händer även den bästa nissen.</p>
        : me.stopped ? <p role="status"><span aria-hidden="true">✓</span> Du har stoppat. Titta på TV:n.</p>
        : stage === 'done' ? <p role="status">Titta på TV:n.</p>
        : <button className="gissatiden-stopp nasta" disabled={stage === 'countdown'} onClick={stop}>Stopp</button>}
    </div>
  )
}
