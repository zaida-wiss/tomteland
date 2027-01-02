import { useEffect, useState } from 'react'
import type { GameView } from '@tomteland/shared'
import './gissatiden.css'
import { Resultattabell, type Resultatprofiler } from './Resultattabell'
import { Vantevy } from './Vantevy'
import { ReadyCall } from './ReadyCall'
import { ReadAloud } from './ReadAloud'
import { KlockKnapp } from './KlockKnapp'

type Timing = NonNullable<GameView['timing']>

// Servern äger tiden. Här räknas bara visningen före start ned, aldrig tiden som ska gissas.
export function useCountdown(remaining: number, paused = false) {
  const [seconds, setSeconds] = useState(Math.ceil(remaining / 1000))
  useEffect(() => {
    const end = Date.now() + remaining
    const update = () => setSeconds(Math.max(1, Math.ceil((end - Date.now()) / 1000)))
    update()
    // Under paus står siffran still (#737).
    if (paused) return
    const timer = window.setInterval(update, 200)
    return () => window.clearInterval(timer)
  }, [remaining, paused])
  return seconds
}

export function Countdown({ remaining }: { remaining: number }) {
  return <strong role="timer" className="countdown" aria-label="Nedräkning">{useCountdown(remaining)}</strong>
}

type Reveal = NonNullable<Timing['reveal']>

const STEP = 5000

// Steg 0 visar tiderna, steg 1 vinnaren och steg 2 platserna. Servern säger hur långt det är kvar, så att omladdning ger samma steg.
// Servern skickar ingen ny vy vid stegbytena, så båda räknas ned här.
function useReveal(reveal: Reveal) {
  const [step, setStep] = useState(reveal.step)
  const { next } = reveal
  useEffect(() => {
    setStep(reveal.step)
    if (next === undefined) return
    const timers = ([1, 2] as const).filter(to => to > reveal.step)
      .map((to, index) => window.setTimeout(() => setStep(to), next + index * STEP))
    return () => timers.forEach(timer => window.clearTimeout(timer))
  }, [reveal.step, next])
  return step
}

// Tid i minuter, sekunder och tiondelar: 1:29,0.
const clock = (ms: number) => {
  const tenths = Math.round(ms / 100)
  return Math.floor(tenths / 600) + ':' + String(Math.floor(tenths / 10) % 60).padStart(2, '0') + ',' + (tenths % 10)
}

// Avståndet från målet i sekunder, lika på båda sidor. Målet är 2 minuter, och 30 sekunder i finalens utslag (#852).
const fromTarget = (ms: number, utslag?: boolean) => {
  const tenths = Math.round(Math.abs(ms - (utslag ? 30000 : 120000)) / 100)
  const goal = utslag ? '30 sekunder' : '2 minuter'
  return tenths ? String(tenths / 10).replace('.', ',') + (tenths === 10 ? ' sekund' : ' sekunder') + ' från ' + goal : 'Exakt ' + goal
}

function Reveal({ reveal, names, profiles, utslag }: { reveal: Reveal, names?: string[], profiles?: Resultatprofiler, utslag?: boolean }) {
  const step = useReveal(reveal)
  // Stoppordningen till steg 2, sedan resultattabellen (#1101). Utslaget delar inga tomtepengar och har ingen tabell.
  const table = step === 2 && !utslag
  const rows = step === 2 ? [...reveal.results].sort((a, b) => a.place - b.place) : reveal.results
  const winners = step >= 1 ? reveal.results.filter(row => row.winner) : []
  return (
    <>
    {winners.length > 0 && (
      <div className="gissatiden-storvinnare" role="status">
        {winners.map(row => <p key={row.seat}><strong>{names?.[row.seat - 1] ?? 'Nisse ' + row.seat}</strong> <span>{fromTarget(row.time, utslag)}</span></p>)}
      </div>
    )}
    {table ? (
      <Resultattabell names={names} profiles={profiles} rows={rows.map(row => ({
        seat: row.seat, place: row.place, points: row.amount, clock: true,
        detail: (row.late ? clock(row.time) + ' (för sent)' : clock(row.time)) + (row.shared ? ', delad plats' : row.winner ? ', vinnare' : '')
      }))} />
    ) : (
    <ol className={'gissatiden-ordning' + (step === 2 ? ' sorterad' : '') + (rows.length > 6 ? ' manga' : '')} aria-label="Har stoppat" aria-live="polite">
      {rows.map(row => (
        <li key={row.seat} className="gissatiden-rad">
          <span>{names?.[row.seat - 1] ?? 'Nisse ' + row.seat}</span>
          {step >= 1 && (row.winner || row.shared) && <span className="gissatiden-vinnare"><span aria-hidden="true">♛ </span>{row.shared ? 'Delad plats ' + row.place : 'Vinnare'}</span>}
          <span className="gissatiden-tid">{row.late ? clock(row.time) + ' (för sent)' : clock(row.time)}</span>
        </li>
      ))}
    </ol>
    )}
    </>
  )
}

// TV:n: nedräkningen, sedan bara vilka som har stoppat, i ordning. När alla har stoppat: tiderna, vinnaren och tomtepengarna.
export function GissaTidenTv({ timing, names, profiles }: { timing: Timing, names?: string[], profiles?: Resultatprofiler }) {
  const goal = timing.utslag ? '30 sekunder' : 'två minuter'
  return (
    <div className="gissatiden">
      <h2>Gissa tiden</h2>
      {timing.utslag && <p className="gissatiden-text">Utslag: de som ligger lika spelar.</p>}
      {timing.stage === 'ready' ? <p className="gissatiden-text">{timing.utslag ? 'Tryck på Redo.' : 'Väntar på Redo från de delade ettorna.'}</p> : timing.stage === 'countdown' ? (
        <>
          {timing.replay && !timing.utslag && <p className="gissatiden-text">Omspel: de delade ettorna spelar igen. En chans var.</p>}
          <p className="gissatiden-text">Vänd mobilen med baksidan uppåt.</p>
          <Countdown remaining={timing.countdown ?? 0} />
          <p>Tryck på Stopp när du tror att {goal} har gått.</p>
        </>
      ) : <p className={'gissatiden-text' + (timing.stage === 'done' ? ' gissatiden-klart' : '')}>{timing.stage === 'done' ? 'Klart!' : `Känn efter. Tryck på Stopp när du tror att ${goal} har gått.`}</p>}
      {(timing.stage === 'countdown' || timing.stage === 'running') && <ReadAloud clip={timing.utslag ? 'gissa-tiden-tv-utslag' : 'gissa-tiden-tv'} auto={timing.stage === 'countdown'} shared />}
      {timing.reveal ? <Reveal reveal={timing.reveal} names={names} profiles={profiles} utslag={timing.utslag} /> : timing.stage !== 'countdown' && (
        <ol className="gissatiden-ordning" aria-label="Har stoppat" aria-live="polite">
          {timing.stopped.map(seat => <li key={seat}><span aria-hidden="true">✓</span> {names?.[seat - 1] ?? 'Nisse ' + seat}</li>)}
        </ol>
      )}
    </div>
  )
}

// Mobilen: en enda stor knapp, för barn först Start (#1262). Inget här får avslöja hur lång tid som har gått.
export function GissaTidenMobil({ timing, begin, stop, redo }: { timing: Timing, begin: () => void, stop: () => void, redo: () => void }) {
  const { me, stage } = timing
  return (
    <div className="gissatiden">
      {!me ? <p role="status">Titta på TV:n.</p>
        : me.late ? <><p role="status">Oj, gränsen är passerad! Det här med tidsuppfattning kanske inte är din starkaste sida.</p><ReadAloud clip="gissa-tiden-sen" shared /></>
        : me.stopped ? (stage === 'done' ? <p role="status"><span aria-hidden="true">✓</span> Du har stoppat. Titta på TV:n.</p> : <Vantevy detalj="Du har stoppat" />)
        : stage === 'ready' ? (me.redo ? <ReadyCall onReady={redo} /> : <p role="status">Titta på TV:n.</p>)
        : stage === 'done' ? <p role="status">Titta på TV:n.</p>
        : <KlockKnapp key={me.start ? 'start' : 'stopp'} kind={me.start ? 'start' : 'stopp'} disabled={stage === 'countdown'} onClick={me.start ? begin : stop} />}
    </div>
  )
}
