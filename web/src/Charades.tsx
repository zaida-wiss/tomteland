import { useEffect, useState } from 'react'
import type { MinigameView } from '@tomteland/shared'
import type { ElfProfile } from '@tomteland/shared'
import { ElfPortrait } from './ElfPortrait'
import { beep } from './sound'
import { ReadAloud } from './ReadAloud'
import { SymbolButton } from './Icon'
import { OwnTeam, TeamList, TeamResult } from './CharadeTeams'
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

// Knappen kommer en stund efter att vinnaren visats, så att alla hinner se vem det blev först.
function useAfter(ms: number, key: unknown) {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    setShown(false)
    const timer = window.setTimeout(() => setShown(true), ms)
    return () => window.clearTimeout(timer)
  }, [ms, key])
  return shown
}

type Props = {
  round: MinigameView, tv: boolean, names?: string[], profiles?: Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo'>[]
  award: (winner: number) => void, protest: () => void, vote: (agree: boolean) => void
}

export function Charades({ round, tv, names, profiles, award, protest, vote }: Props) {
  const [opened, setOpened] = useState(false)
  const nisse = (seat: number) => names?.[seat - 1] ?? 'Nisse ' + seat
  // Pip och slutljud spelas i alla telefoner och på TV:n (TV:n kan stängas av med ljudknappen).
  const step = useCountdown(round.countdown, true)
  const counting = step > 0
  const reading = useReading(round.countdown, round.reading)
  const canAppeal = useAfter(2000, round.pick)
  useEndSound(round, true)
  // En webbläsare kan inte garantera att privat ljud går till hörlurar.
  if (!counting && !round.finished && round.prompt && !opened) {
    return <div className="charade">
      <h3>Julcharader</h3>
      {round.teams && <OwnTeam round={round} nisse={nisse} />}
      <p>Se till att bara du ser skärmen.</p>
      <button className="nasta" onClick={() => setOpened(true)}>Jag är redo</button>
    </div>
  }
  return (
    <div className="charade">
      <h3>Julcharader</h3>
      {round.teams && !round.finished && (
        <>
          <p className="omgang">Omgång {round.turn} av {round.turns}</p>
          <OwnTeam round={round} nisse={nisse} />
        </>
      )}
      {round.finished && round.teams ? <TeamResult round={round} nisse={nisse} tv={tv} />
      : round.finished ? (
        <strong aria-live="polite">{round.winner
          ? `${nisse(round.winner)} vinner ${round.reward} tomtepeng!`
          : 'Charaden är slut. Ingen fick pris den här gången.'}</strong>
      ) : (
        <>
          {round.pick && !round.voting && (
            <div className="winner" role="status">
              {(() => {
                const elf = profiles?.find(p => p.seat === round.pick)
                return elf && <ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} />
              })()}
              <strong>{nisse(round.pick)} gissade rätt först!</strong>
            </div>
          )}
          {counting && <strong role="timer" className="countdown" aria-label="Nedräkning">{step}</strong>}
          {counting ? null : reading ? <span role="status">Läs uppdraget. Tiden startar snart.</span> : <Clock remaining={round.remaining} />}
          {counting ? null : round.prompt ? (
            <>
              <p>Det är din tur. Utan att prata ska du få dina medspelare att gissa vad du gör.</p>
              <strong data-testid="charade-prompt">{round.prompt}</strong>
              {!round.pick && round.speech?.[1] && <ReadAloud key={round.speech[1]} clip={round.speech[1]} />}
              {round.pick ? <p role="status">{round.voting ? `Medspelarna röstar om ${nisse(round.pick)} …` : 'Väntar på om någon överklagar …'}</p> : (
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
              <p>{nisse(round.actor)} visar en charad. {!round.teams ? 'Försök gissa vad som händer.'
                : tv ? 'Bara det egna laget gissar.'
                  : round.spectator ? 'Ett annat lag gissar.' : 'Ditt lag gissar. Försök gissa vad som händer.'}</p>
              {round.protest && canAppeal && <SymbolButton glyph="✋" label="Överklaga" className="protest" onClick={protest} />}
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
                : <p>{round.teams ? 'Rätt gissning ger laget ett poäng.' : `Första rätta svaret ger ${round.reward} tomtepeng.`}</p>}
              {tv && round.teams && <TeamList round={round} nisse={nisse} />}
            </>
          )}
        </>
      )}
    </div>
  )
}
