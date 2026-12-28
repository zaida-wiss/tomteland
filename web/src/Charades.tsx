import { useEffect, useState } from 'react'
import type { MinigameView } from '@tomteland/shared'
import type { ElfProfile } from '@tomteland/shared'
import { beep } from './sound'
import { ReadAloud } from './ReadAloud'
import { ReadyCall } from './ReadyCall'
import { Vantevy } from './Vantevy'
import { ElfPortrait } from './ElfPortrait'
import { CharadeResult } from './CharadeResult'
import { CardPicture, CharadeCards } from './CharadeCards'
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
}

export function Charades({ round, tv, names, profiles, guess }: Props) {
  const [opened, setOpened] = useState(false)
  const nisse = (seat: number) => names?.[seat - 1] ?? 'Nisse ' + seat
  // Pip och slutljud spelas i alla telefoner och på TV:n (TV:n kan stängas av med ljudknappen).
  const step = useCountdown(round.countdown, true)
  const counting = step > 0
  const reading = useReading(round.countdown, round.reading)
  useEndSound(round, true)
  const omgang = round.turns ? <p className="omgang">Omgång {round.turn} av {round.turns}{tv && ` · ${nisse(round.actor)} visar. Alla andra gissar.`}</p> : null
  const points = (seat: number) => round.points?.[seat - 1] ?? 0
  const own = !tv && round.seat !== undefined && round.points
    && <p className="eget-lag" data-testid="own-points">Du har {points(round.seat)} poäng</p>
  // En webbläsare kan inte garantera att privat ljud går till hörlurar.
  if (!counting && !round.finished && round.prompt && !opened) {
    return <div className="charade">
      <h3>Julcharader</h3>
      {own}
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
      {round.finished ? <Finished round={round} tv={tv} nisse={nisse} profiles={profiles} />
      : (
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
                : round.solved ? <Vantevy detalj="Rätt!" />
                : !tv && <p>{nisse(round.actor)} visar en charad. Försök gissa vad som händer.</p>}
              {cards && <CharadeCards cards={cards} lock={round.lock} guess={guess} />}
              {round.spectator ? <p>Du tittar på tills charaden är slut.</p>
                : !tv && !cards && !round.solved && <p>Rätt gissning ger dig 50 poäng.</p>}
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
        {seat && round.correct?.includes(seat) && <p role="status">Du gissade rätt: <strong>+50 poäng</strong></p>}
        {seat && round.payouts ? <p>{own ? `Du fick ${own} tomtepengar i julcharaderna.` : 'Du fick inga tomtepengar den här gången.'}</p>
          : seat && round.points && <p className="eget-lag" data-testid="own-points">Du har {round.points[seat - 1] ?? 0} poäng</p>}
        <p>Titta på TV:n.</p>
      </div>
    )
  }
  const correct = round.correct ?? []
  const choices = [
    ...round.answer ? [{ id: round.answerCard?.id, symbol: round.answerCard?.symbol, text: round.answer, right: true, seats: correct }] : [],
    ...(round.wrong ?? []).map(choice => ({ ...choice, right: false }))
  ]
  return (
    <>
      {/* Varje val med bild och text, och nissarna som valde det under (ägaren 2026-12-27). Rätt svar först. */}
      <ul className="charad-val" data-antal={choices.length > 8 ? 'manga' : choices.length > 3 ? 'flera' : 'fa'}>
        {choices.map(choice => (
          <li key={choice.id ?? choice.text} className={choice.right ? 'charad-val-kort charad-svar' : 'charad-val-kort'}>
            {choice.id && <CardPicture id={choice.id} symbol={choice.symbol!} />}
            {choice.right ? <p role="status">Det var: <strong>{choice.text}</strong></p> : <p>{choice.text}</p>}
            <Choosers seats={choice.seats} label={choice.right ? 'Rätt gissat' : 'Valde ' + choice.text} nisse={nisse} profiles={profiles}
              detail={choice.right ? seat => `+50 poäng · totalt ${round.points?.[seat - 1] ?? 0}` : undefined} />
          </li>
        ))}
      </ul>
      <p className="charad-poang">
        {!correct.length && 'Ingen gissade rätt. '}
        {round.payouts && <><strong>Julcharaderna är slut.</strong> Den som har visat får lika mycket som den som gissat bäst.</>}
      </p>
    </>
  )
}

// Upp till tre på samma val syns som hela nissar med namn. Fler blir ansikten, så att alla får plats.
function Choosers({ seats, label, nisse, profiles = [], detail }: {
  seats: number[], label: string, nisse: (seat: number) => string, profiles?: Props['profiles'], detail?: (seat: number) => string
}) {
  if (!seats.length) return null
  const faces = seats.length > 3
  return (
    <ul className={faces ? 'charad-ansikten' : 'charad-nissar'} aria-label={label}>
      {seats.map(seat => {
        const elf = profiles.find(profile => profile.seat === seat)
        return (
          <li key={seat} className={faces ? undefined : 'charad-nisse'}>
            <span className="charad-figur" aria-hidden="true">{elf && <ElfPortrait id={elf.id} face={elf.face} photo={elf.photo} view={faces ? 'head' : 'full'} />}</span>
            <span className={faces ? 'bara-upplast' : 'charad-namn'}>
              {elf?.playerName && <span>{elf.playerName} </span>}
              <b>{nisse(seat)}</b>{detail && <> <span>{detail(seat)}</span></>}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
