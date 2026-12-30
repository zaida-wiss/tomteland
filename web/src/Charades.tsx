import { visningsnamn } from './namn'
import { useEffect, useState } from 'react'
import type { MinigameView } from '@tomteland/shared'
import type { ElfProfile } from '@tomteland/shared'
import { beep } from './sound'
import { ReadAloud } from './ReadAloud'
import { ReadyCall } from './ReadyCall'
import { Vantevy } from './Vantevy'
import { CharadeResult } from './CharadeResult'
import { CharadeCards } from './CharadeCards'
import { CharadeTeams } from './CharadeTeams'
import { CharadeChoices } from './CharadeChoices'
import { teamName } from './teamName'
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
  round: MinigameView, tv: boolean, names?: string[], profiles?: Pick<ElfProfile, 'seat' | 'id' | 'face' | 'photo' | 'playerName'>[]
  guess: (card: string) => void
  /** Den egna spelaren spelar som barn (#1194). */
  child?: boolean
}

export function Charades({ round, tv, names, profiles, guess, child }: Props) {
  const [opened, setOpened] = useState(false)
  const nisse = (seat: number) => names?.[seat - 1] ?? 'Nisse ' + seat
  // Meningarna säger spelarens förnamn (#1134). Listorna visar både eget namn och nissenamn.
  const namn = (seat: number) => visningsnamn(names, profiles ?? [])?.[seat - 1] ?? nisse(seat)
  // Pip och slutljud spelas i alla telefoner och på TV:n (TV:n kan stängas av med ljudknappen).
  const step = useCountdown(round.countdown, true)
  const counting = step > 0
  const reading = useReading(round.countdown, round.reading)
  useEndSound(round, true)
  const omgang = round.turns ? <p className="omgang">Omgång {round.turn} av {round.turns}{tv && !round.acts && ` · ${namn(round.actor)} visar. Alla andra gissar.`}{round.team && ` · Du är med i ${teamName(round.team - 1)}`}</p> : null
  const points = (seat: number) => round.points?.[seat - 1] ?? 0
  const own = !tv && round.seat !== undefined && round.points
    && <p className="eget-lag" data-testid="own-points">Du har {points(round.seat)} poäng</p>
  // En webbläsare kan inte garantera att privat ljud går till hörlurar.
  if (!counting && !round.finished && round.prompt && !opened) {
    return <div className="charade">
      <h3>Julcharader</h3>
      {own}
      {round.team && <p>Du är med i {teamName(round.team - 1)}</p>}
      <p>Se till att bara du ser skärmen.</p>
      <ReadyCall onReady={() => setOpened(true)} />
    </div>
  }
  const cards = !tv && !counting && !reading && round.cards
  return (
    <div className="charade">
      <h3>Julcharader</h3>
      {/* Med korten framme visas bara klockan och korten, så att de ryms på en liten mobil. */}
      {!round.finished && !cards && <>{omgang}{own}</>}
      {round.finished ? tv && round.acts ? <CharadeTeams round={round} namn={namn} nisse={nisse} profiles={profiles} />
        : <Finished round={round} tv={tv} nisse={nisse} profiles={profiles} />
      : (
        <>
          {counting && <strong role="timer" className="countdown" aria-label="Nedräkning">{step}</strong>}
          {counting ? null : reading ? <span role="status">{round.prompt ? 'Läs uppdraget. ' : ''}Tiden startar snart.</span> : <Clock remaining={round.remaining} />}
          {counting ? null : tv && round.acts ? <CharadeTeams round={round} namn={namn} nisse={nisse} profiles={profiles} />
          : round.prompt ? (
            <>
              <p>Det är din tur. Utan att prata ska du få dina medspelare att gissa vad du gör.</p>
              <strong data-testid="charade-prompt">{round.prompt}</strong>
              {round.speech?.[1] && <ReadAloud key={round.speech[1]} clip={round.speech[1]} />}
              <p>De väljer bland bildkort i sina mobiler.</p>
            </>
          ) : (
            <>
              {round.seat && !cards && <p>Du är {namn(round.seat)}.</p>}
              {cards ? <p>{round.team && `${teamName(round.team - 1)} · `}Vad visar {namn(round.actor)}?</p>
                : round.solved ? <Vantevy detalj="Rätt!" />
                : !tv && <p>{namn(round.actor)} visar en charad. Försök gissa vad som händer.</p>}
              {cards && <CharadeCards cards={cards} lock={round.lock} guess={guess} child={child} />}
              {round.spectator ? <p>Du tittar på tills charaden är slut.</p>
                : !tv && !cards && !round.solved && <p>Ju snabbare du gissar rätt, desto mer poäng.</p>}
              {tv && !!round.correct?.length && <CharadeResult seats={round.correct} nisse={nisse} profiles={profiles} detail={() => '✓'} />}
            </>
          )}
        </>
      )}
    </div>
  )
}

// Efter varje charad: TV:n visar svaret och de som gissade rätt, med summan hittills. Sist sägs vad poängen blev.
// Mobilen har bara det egna och hänvisar till TV:n (#981).
function Finished({ round, tv, nisse, profiles }: Pick<Props, 'round' | 'tv' | 'profiles'> & { nisse: (seat: number) => string }) {
  if (!tv) {
    const seat = round.seat
    const own = seat ? round.payouts?.[seat - 1] ?? 0 : 0
    return (
      <div className="charad-eget">
        {seat && round.correct?.includes(seat) && <p role="status">Du gissade rätt: <strong>+{round.won?.[round.correct.indexOf(seat)]} poäng</strong></p>}
        {seat && round.payouts ? <p>{own ? `Du fick ${own} tomtepengar i julcharaderna.` : 'Du fick inga tomtepengar den här gången.'}</p>
          : seat && round.points && <p className="eget-lag" data-testid="own-points">Du har {round.points[seat - 1] ?? 0} poäng</p>}
        <p>Titta på TV:n.</p>
      </div>
    )
  }
  const correct = round.correct ?? []
  return (
    <>
      <CharadeChoices round={round} nisse={nisse} profiles={profiles} />
      <p className="charad-poang">
        {!correct.length && 'Ingen gissade rätt. '}
        {round.payouts && <><strong>Julcharaderna är slut.</strong> Den som har visat får lika mycket som den som gissat bäst.</>}
      </p>
    </>
  )
}
