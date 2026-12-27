import { useEffect, useState } from 'react'
import type { MinigameView } from '@tomteland/shared'
import type { ElfProfile } from '@tomteland/shared'
import { ElfPortrait } from './ElfPortrait'
import { beep } from './sound'
import { ReadAloud } from './ReadAloud'
import { ReadyCall } from './ReadyCall'
import { OwnTeam, TeamList, TeamResult } from './CharadeTeams'
import { CharadeCards } from './CharadeCards'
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
  round: MinigameView, tv: boolean, names?: string[], profiles?: Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo'>[]
  guess: (card: string) => void
}

export function Charades({ round, tv, names, profiles, guess }: Props) {
  const [opened, setOpened] = useState(false)
  const nisse = (seat: number) => names?.[seat - 1] ?? 'Nisse ' + seat
  // Pip och slutljud spelas i alla telefoner och på TV:n (TV:n kan stängas av med ljudknappen).
  const step = useCountdown(round.countdown, true)
  const counting = step > 0
  const reading = useReading(round.countdown, round.reading)
  useEndSound(round, true)
  // Förra svaret visas medan nästa omgång förbereds (#667, #906), så att alla ser vad det var.
  const last = (round.finished || counting || reading) && round.last && (
    <div className="winner" role="status">
      {(() => {
        const elf = profiles?.find(p => p.seat === round.last!.winner)
        return elf && <ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} />
      })()}
      <strong>{round.last.winner ? `${nisse(round.last.winner)} gissade rätt först!` : 'Ingen gissade rätt.'}</strong>
      <span>Det var: <strong>{round.last.answer}</strong></span>
    </div>
  )
  // En webbläsare kan inte garantera att privat ljud går till hörlurar.
  if (!counting && !round.finished && round.prompt && !opened) {
    return <div className="charade">
      <h3>Julcharader</h3>
      {round.teams && <OwnTeam round={round} nisse={nisse} />}
      {last}
      <p>Se till att bara du ser skärmen.</p>
      <ReadyCall label="Jag är redo" onReady={() => setOpened(true)} />
    </div>
  }
  const cards = !tv && !counting && !reading && round.cards
  return (
    <div className="charade">
      <h3>Julcharader</h3>
      {/* Med korten framme visas bara klockan och korten, så att de ryms på en liten mobil. */}
      {round.teams && !round.finished && !cards && (
        <>
          <p className="omgang">{round.playoff && 'Utslag · '}Omgång {round.turn} av {round.turns}{tv && ` · ${nisse(round.actor)} visar.${round.solo ? ' De andra gissar.' : ' Bara det egna laget gissar.'}`}</p>
          <OwnTeam round={round} nisse={nisse} />
        </>
      )}
      {last}
      {round.finished && round.teams ? <TeamResult round={round} nisse={nisse} tv={tv} />
      : round.finished ? (
        <strong aria-live="polite">{round.winner
          ? `${nisse(round.winner)} gissade rätt först!`
          : 'Charaden är slut. Ingen gissade rätt.'}{round.answer && ` Det var: ${round.answer}`}</strong>
      ) : (
        <>
          {counting && <strong role="timer" className="countdown" aria-label="Nedräkning">{step}</strong>}
          {counting ? null : reading ? <span role="status">{round.prompt ? 'Läs uppdraget. ' : ''}Tiden startar snart.</span> : <Clock remaining={round.remaining} />}
          {counting ? null : round.prompt ? (
            <>
              <p>Det är din tur. Utan att prata ska du få dina medspelare att gissa vad du gör.</p>
              <strong data-testid="charade-prompt">{round.prompt}</strong>
              {round.speech?.[1] && <ReadAloud key={round.speech[1]} clip={round.speech[1]} />}
              <p>De väljer bland bildkort i sina mobiler.</p>
            </>
          ) : (
            <>
              {round.seat && !cards && <p>Du är {nisse(round.seat)}.</p>}
              {cards ? <p>Vad visar {nisse(round.actor)}?</p>
                : !(tv && round.teams) && <p>{nisse(round.actor)} visar en charad. {!round.teams || round.solo ? 'Försök gissa vad som händer.'
                : round.spectator ? 'Ett annat lag gissar.' : 'Ditt lag gissar. Försök gissa vad som händer.'}</p>}
              {cards && <CharadeCards cards={cards} lock={round.lock} guess={guess} />}
              {round.spectator ? <p>Du tittar på tills charaden är slut.</p>
                // TV:n visar lagen med poäng i stället, så att alla namn får plats.
                : !(tv && round.teams) && !cards && round.teams && <p>{round.solo ? 'Gissar du rätt först får både du och den som visar ett poäng.' : 'Rätt gissning ger laget ett poäng.'}</p>}
              {tv && round.teams && <TeamList round={round} nisse={nisse} />}
            </>
          )}
        </>
      )}
    </div>
  )
}
