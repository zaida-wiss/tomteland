import { useEffect, useState } from 'react'
import type { MinigameView } from '@tomteland/shared'
import { ReadAloud } from './ReadAloud'
import './charades.css'

function Clock({ remaining }: { remaining: number }) {
  const [seconds, setSeconds] = useState(Math.ceil(remaining / 1000))
  useEffect(() => {
    const end = Date.now() + remaining
    function update() {
      setSeconds(Math.max(0, Math.ceil((end - Date.now()) / 1000)))
    }
    update()
    const timer = window.setInterval(update, 200)
    return () => window.clearInterval(timer)
  }, [remaining])
  return <span role="timer">{seconds} s kvar</span>
}

// Läsningen räknas lokalt. Texten visas utan nedräkning tills de första 10 sekunderna gått.
function useReading(reading: number) {
  const [done, setDone] = useState(reading <= 0)
  useEffect(() => {
    setDone(reading <= 0)
    if (reading <= 0) return
    const timer = window.setTimeout(() => setDone(true), reading)
    return () => window.clearTimeout(timer)
  }, [reading])
  return !done
}

type Props = { round: MinigameView, award: (winner: number) => void }

export function Charades({ round, award }: Props) {
  const reading = useReading(round.reading)
  return (
    <div className="charade">
      <h3>Julcharader</h3>
      {round.finished ? (
        <strong aria-live="polite">{round.winner
          ? `Nisse ${round.winner} vinner ${round.reward} tomtepeng!`
          : 'Charaden är slut. Ingen fick pris den här gången.'}</strong>
      ) : (
        <>
          {reading ? <span role="status">Läs uppdraget. Tiden startar snart.</span> : <Clock remaining={round.remaining} />}
          {round.speech && <ReadAloud clips={round.speech} />}
          {round.prompt ? (
            <>
              <p>Visa detta utan ord. Håll mobilen hemlig!</p>
              <strong data-testid="charade-prompt">{round.prompt}</strong>
              <p>Vem gissade rätt först?</p>
              {round.guessers?.map(seat => (
                <button key={seat} onClick={() => award(seat)}>Nisse {seat} gissade rätt</button>
              ))}
            </>
          ) : (
            <>
              {round.seat && <p>Du är Nisse {round.seat}.</p>}
              <p>Nisse {round.actor} visar en charad.</p>
              {round.spectator ? <p>Du tittar på tills charaden är slut.</p>
                : <p>Gissa högt! Första rätta svaret ger {round.reward} tomtepeng.</p>}
            </>
          )}
        </>
      )}
    </div>
  )
}
