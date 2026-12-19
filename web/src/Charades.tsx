import { useEffect, useState } from 'react'
import type { MinigameView } from '@tomteland/shared'
import type { ElfProfile } from '@tomteland/shared'
import { ElfPortrait } from './ElfPortrait'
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
function useCountdown(countdown: number, loud: boolean) {
  const [step, setStep] = useState(Math.ceil(countdown / 1000))
  useEffect(() => {
    const end = Date.now() + countdown
    let last = -1
    function update() {
      const next = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setStep(next)
      if (next === last) return
      last = next
      if (loud && countdown > 0) beep(next > 0 ? [520] : [880], next > 0 ? 0.15 : 0.35)
    }
    update()
    if (countdown <= 0) return
    const timer = window.setInterval(update, 100)
    return () => window.clearInterval(timer)
  }, [countdown, loud])
  return step
}

// Ljud i alla telefoner när charadetiden är slut.
function useEndSound(round: MinigameView, loud: boolean) {
  useEffect(() => {
    if (!loud || round.finished || round.remaining <= 0) return
    const timer = window.setTimeout(
      () => beep([880, 660, 440], 0.3), round.countdown + round.reading + round.remaining)
    return () => window.clearTimeout(timer)
  }, [loud, round.finished, round.countdown, round.reading, round.remaining])
}

type Props = {
  round: MinigameView, names?: string[], profiles?: Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo'>[]
  award: (winner: number) => void, protest: () => void, vote: (agree: boolean) => void
}

export function Charades({ round, names, profiles, award, protest, vote }: Props) {
  const nisse = (seat: number) => names?.[seat - 1] ?? 'Nisse ' + seat
  // Pip och slutljud spelas i alla telefoner och på TV:n (TV:n kan stängas av med ljudknappen).
  const step = useCountdown(round.countdown, true)
  const counting = step > 0
  const reading = useReading(round.countdown, round.reading)
  useEndSound(round, true)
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
              {round.pick ? <p role="status">{round.voting ? `Medspelarna röstar om ${nisse(round.pick)} …` : `Du valde ${nisse(round.pick)}. Väntar på protester …`}</p> : (
                <>
                  <p>{round.choosing ? 'Tiden är slut. Tryck på nissen som gissade rätt.' : 'Vem gissade rätt först?'}</p>
                  <div className="guessers">
                    {round.guessers?.map(seat => {
                      const elf = profiles?.find(p => p.seat === seat)
                      return (
                        <button key={seat} className="guesser" aria-label={nisse(seat) + ' gissade rätt'}
                          onClick={() => award(seat)}>
                          {elf && <ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} />}
                          <span>{nisse(seat)}</span>
                        </button>
                      )
                    })}
                  </div>
                </>
              )}
            </>
          ) : (
            <>
              {round.seat && <p>Du är {nisse(round.seat)}.</p>}
              <p>{nisse(round.actor)} visar en charad.</p>
              {round.pick && <p role="status">{nisse(round.actor)} valde {nisse(round.pick)}.</p>}
              {round.protest && <button className="protest" onClick={protest}>Protest</button>}
              {round.voting && !round.canVote && <p role="status">Omröstning pågår …</p>}
              {round.canVote && (
                <div className="vote" role="group" aria-label={'Stämmer valet av ' + nisse(round.pick!) + '?'}>
                  <span>Stämmer valet?</span>
                  <button onClick={() => vote(true)} aria-label="Stämmer">👍</button>
                  <button onClick={() => vote(false)} aria-label="Stämmer inte">👎</button>
                </div>
              )}
              {round.choosing && !round.pick && !round.finished && <p>Väntar på att {nisse(round.actor)} väljer.</p>}
              {round.spectator ? <p>Du tittar på tills charaden är slut.</p>
                : <p>Gissa högt! Första rätta svaret ger {round.reward} tomtepeng.</p>}
            </>
          )}
        </>
      )}
    </div>
  )
}
