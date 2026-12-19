import { useEffect, useState } from 'react'
import type { MinigameView } from '@tomteland/shared'
import { ReadAloud } from './ReadAloud'
import { beep } from './sound'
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
function useReading(countdown: number, reading: number) {
  const total = countdown + reading
  const [done, setDone] = useState(total <= 0)
  useEffect(() => {
    setDone(total <= 0)
    if (total <= 0) return
    const timer = window.setTimeout(() => setDone(true), total)
    return () => window.clearTimeout(timer)
  }, [total])
  return !done
}

// 3-2-1 före charaden: ett pip per siffra i alla telefoner och ett högre pip när det är dags.
function useCountdown(countdown: number, phone: boolean) {
  const [step, setStep] = useState(Math.ceil(countdown / 1000))
  useEffect(() => {
    const end = Date.now() + countdown
    let last = -1
    function update() {
      const next = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setStep(next)
      if (next === last) return
      last = next
      if (phone && countdown > 0) beep(next > 0 ? [520] : [880], next > 0 ? 0.15 : 0.35)
    }
    update()
    if (countdown <= 0) return
    const timer = window.setInterval(update, 100)
    return () => window.clearInterval(timer)
  }, [countdown, phone])
  return step
}

// Ljud i alla telefoner när charadetiden är slut.
function useEndSound(round: MinigameView, phone: boolean) {
  useEffect(() => {
    if (!phone || round.finished || round.remaining <= 0) return
    const timer = window.setTimeout(
      () => beep([880, 660, 440], 0.3), round.countdown + round.reading + round.remaining)
    return () => window.clearTimeout(timer)
  }, [phone, round.finished, round.countdown, round.reading, round.remaining])
}

type Props = { round: MinigameView, names?: string[], award: (winner: number) => void }

export function Charades({ round, names, award }: Props) {
  const nisse = (seat: number) => names?.[seat - 1] ?? 'Nisse ' + seat
  const phone = round.seat !== undefined
  const step = useCountdown(round.countdown, phone)
  const counting = step > 0
  const reading = useReading(round.countdown, round.reading)
  useEndSound(round, phone)
  return (
    <div className="charade">
      <h3>Julcharader</h3>
      {round.finished ? (
        <strong aria-live="polite">{round.winner
          ? `${nisse(round.winner)} vinner ${round.reward} tomtepeng!`
          : 'Charaden är slut. Ingen fick pris den här gången.'}</strong>
      ) : (
        <>
          {counting && <strong role="timer" className="countdown" aria-label="Nedräkning">{step}</strong>}
          {counting ? null : reading ? <span role="status">Läs uppdraget. Tiden startar snart.</span> : <Clock remaining={round.remaining} />}
          {!counting && round.speech && <ReadAloud clips={round.speech} />}
          {counting ? null : round.prompt ? (
            <>
              <p>Visa detta utan ord. Håll mobilen hemlig!</p>
              <strong data-testid="charade-prompt">{round.prompt}</strong>
              <p>Vem gissade rätt först?</p>
              {round.guessers?.map(seat => (
                <button key={seat} onClick={() => award(seat)}>{nisse(seat)} gissade rätt</button>
              ))}
            </>
          ) : (
            <>
              {round.seat && <p>Du är {nisse(round.seat)}.</p>}
              <p>{nisse(round.actor)} visar en charad.</p>
              {round.spectator ? <p>Du tittar på tills charaden är slut.</p>
                : <p>Gissa högt! Första rätta svaret ger {round.reward} tomtepeng.</p>}
            </>
          )}
        </>
      )}
    </div>
  )
}
