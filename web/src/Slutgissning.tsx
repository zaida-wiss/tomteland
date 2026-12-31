import { TidKvar } from './TidKvar'
import { useEffect, useState } from 'react'
import type { ClientEvents, GameView } from '@tomteland/shared'
import { Ansikte } from './Ansikte'
import { complete, elfName, nisseName, type Val } from './gissningstext'
import { GissningsVal, type Profiles } from './GissningsVal'
import { misstankar } from './misstankar'
import { kvarValda, urBoken } from './urBoken'

type Final = NonNullable<GameView['final']>
type Answer = Parameters<ClientEvents['seal']>[0][number]

type Props = {
  me: NonNullable<Final['me']>
  profiles: Profiles
  nissar?: GameView['nissar']
  send: (guesses: Answer[]) => void
  /** Öppen diskussion före betänketiden (#367): ingen gissning än. */
  discussion?: boolean
  /** Efter en final utan rätt svar (#312): vad gissningen kostar. */
  price?: number
  /** Rummets misstankebok, som valen hämtas ur (#1366). */
  rum?: string
}

const answer = (val: Val): Answer => ({ culprit: val.culprit!, item: val.item!, place: val.place!, motive: val.motive! })

// Finalen på mobilen: upp till de försök som är kvar, förseglade på en gång efter en bekräftelse.
export function Slutgissning({ me, profiles, nissar, send, discussion, price, rum }: Props) {
  const [open, setOpen] = useState(false)
  const [first, setFirst] = useState<Answer>()
  const [valt, setVal] = useState<Val>({})
  const [confirming, setConfirming] = useState<Answer[]>()
  if (me.sealed) return <p className="forseglad" role="status"><span aria-hidden="true">✓</span> Förseglad</p>
  if (!me.options) {
    if (me.attemptsLeft === 0) return <p className="forseglad" role="status">{price ? `En gissning kostar ${price} tomtepengar. Du har inte råd den här gången.` : 'Inga försök kvar'}</p>
    return discussion ? <p role="status">Du har {me.attemptsLeft} försök kvar. Slutgissningen öppnas när betänketiden börjar. I finalen får du inget svar.</p> : null
  }
  const options = rum ? urBoken(me.options, misstankar(localStorage, rum), nissar) : me.options
  const val = kvarValda(valt, options)
  if (confirming) return (
    <div className="gissning"><div className="gissning-val" role="group" aria-label="Bekräfta slutgissningen">
      <p>{confirming.length === 0 ? 'Vill du avstå från att gissa?'
        : confirming.length === 1 ? 'Försegla din gissning?' : 'Försegla båda gissningarna?'}{price && confirming.length ? ` Det kostar ${price} tomtepengar.` : ''} Det går inte att ändra.</p>
      <div className="gissning-rad">
        <button className="gissning-huvud nasta" onClick={() => send(confirming)}>{confirming.length ? 'Ja, försegla' : 'Ja, avstå'}</button>
        <button className="gissning-knapp" onClick={() => setConfirming(undefined)}>✕ Ändra</button>
      </div>
    </div></div>
  )
  return (
    <div className="gissning">
    {price && <p role="status">En ny gissning kostar {price} tomtepengar.</p>}
    <button className="gissning-knapp" aria-expanded={open} onClick={() => setOpen(!open)}><span aria-hidden="true">🔎</span> Slutgissning</button>
    {open && <GissningsVal key={first ? 2 : 1} label="Dina val" options={options} val={val} change={setVal} profiles={profiles} nissar={nissar}>
      {first && <p>Gissning 1: {elfName(first.culprit, nissar)} är sparad.</p>}
      <button className="gissning-huvud nasta" disabled={!complete(val)}
        onClick={() => setConfirming([...first ? [first] : [], answer(val)])}>Försegla</button>
      <div className="gissning-rad">
        {!first && me.attemptsLeft > 1
          ? <button className="gissning-knapp" disabled={!complete(val)} onClick={() => { setFirst(answer(val)); setVal({}) }}>Gissa en gång till</button>
          : <span />}
        <button className="gissning-knapp" onClick={() => setConfirming(first ? [first] : [])}>{first ? 'Bara den första' : 'Avstå'}</button>
      </div>
    </GissningsVal>}
    </div>
  )
}

// Finalens klocka på TV:n (#367). Diskussionen har en fråga; betänketiden visar bara nedräkningen.
// Servern äger tiden (#567). Här räknas bara visningen ned mellan två vyer, och står still under paus.
function useFinalCountdown(remaining: number, paused: boolean) {
  const [ms, setMs] = useState(remaining)
  useEffect(() => {
    setMs(remaining)
    if (paused) return
    const end = Date.now() + remaining
    const timer = window.setInterval(() => setMs(Math.max(0, end - Date.now())), 200)
    return () => window.clearInterval(timer)
  }, [remaining, paused])
  return ms
}

export function FinalClock({ clock, paused = false }: { clock: NonNullable<Final['clock']>, paused?: boolean }) {
  const total = Math.ceil(useFinalCountdown(clock.remaining, paused) / 1000)
  return (
    <div className="final-clock">
      {clock.stage === 'discussion'
        ? <p>Diskussion. Vill ni fråga varandra någonting innan vi bestämmer oss?</p>
        : <p>Betänketid</p>}
      <TidKvar seconds={total} />
    </div>
  )
}

// TV:n: vem som har förseglat, aldrig vad. Symbol och ord, inte bara färg.
export function Slutgissningar({ final, names, profiles }: { final: Final, names?: string[], profiles?: Profiles }) {
  const seats = [...final.sealed, ...final.waiting].sort((a, b) => a - b)
  // Fler än tio ryms inte med stora ansikten bredvid spelarraden, som redan visar allas (#1184).
  const stora = seats.length <= 10
  return (
    <ul className={stora ? 'slutgissningar ansiktslista' : 'slutgissningar'} aria-label="Slutgissningar">
      {seats.map(seat => <li key={seat}>
        {stora && <Ansikte seat={seat} profiles={profiles} />}
        <span className="nisse-namn">{nisseName(seat, names)}</span> {final.sealed.includes(seat)
          ? <span className="klar"><span aria-hidden="true">✓</span> Förseglad</span>
          : <span><span aria-hidden="true">⌛</span> Väntar</span>}
      </li>)}
    </ul>
  )
}
