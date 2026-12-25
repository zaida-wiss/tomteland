import { useEffect, useState } from 'react'
import type { GameView } from '@tomteland/shared'
import './saker.css'

type Bet = NonNullable<GameView['bet']>
type Challenge = NonNullable<Bet['challenge']>

// Servern avgör tiden. Här visas bara det som är kvar.
function Clock({ remaining }: { remaining: number }) {
  const [seconds, setSeconds] = useState(Math.ceil(remaining / 1000))
  useEffect(() => {
    const end = Date.now() + remaining
    const update = () => setSeconds(Math.max(0, Math.ceil((end - Date.now()) / 1000)))
    update()
    const timer = window.setInterval(update, 200)
    return () => window.clearInterval(timer)
  }, [remaining])
  return <strong role="timer" className="countdown" aria-label="Tid kvar">{seconds}</strong>
}

const duration = ({ seconds, hold }: Challenge) => seconds === null ? undefined
  : `${seconds} sekunder${hold ? ', hela vägen' : ''}`

function Result({ bet }: { bet: Bet }) {
  return (
    <p className="saker-resultat" role="status" data-cleared={bet.cleared}>
      <span aria-hidden="true">{bet.cleared ? '✓' : '✗'}</span> {bet.cleared ? `Klarad! ${bet.reward} tomtepengar` : 'Inte klarad'}
    </p>
  )
}

export function SakerPaDetTv({ bet, names }: { bet: Bet, names?: string[] }) {
  const { challenge, stage, actor } = bet
  return (
    <div className="saker">
      <h2>Säker på det?</h2>
      {stage === 'done' || !challenge ? <p className="saker-text">Klart!</p> : (
        <>
          <p className="saker-vem">{names?.[actor! - 1] ?? 'Nisse ' + actor}</p>
          <p className="saker-text">{challenge.text}</p>
          {stage === 'ready' && duration(challenge) && <p>{duration(challenge)}</p>}
          {stage === 'running' && bet.remaining !== undefined && <Clock remaining={bet.remaining} />}
          {stage === 'result' && <Result bet={bet} />}
        </>
      )}
    </div>
  )
}

// Knappen går att trycka på en sekund in, så att ett dubbeltryck på Starta inte räknas. Servern gör samma sak.
function EndButton({ label, onClick }: { label: string, onClick: () => void }) {
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    const timer = window.setTimeout(() => setArmed(true), 1000)
    return () => window.clearTimeout(timer)
  }, [])
  return <button className="saker-knapp nasta" aria-disabled={!armed} onClick={() => { if (armed) onClick() }}>{label}</button>
}

// Mobilen: den egna utmaningen och en enda knapp. De andra tittar på TV:n.
export function SakerPaDetMobil({ bet, names, begin, stop, missed }: {
  bet: Bet, names?: string[], begin: () => void, stop: () => void, missed: () => void
}) {
  const { challenge, stage, actor, mine } = bet
  return (
    <div className="saker">
      {!mine || !challenge
        ? <p role="status">Titta på TV:n.{actor && ` ${names?.[actor - 1] ?? 'Nisse ' + actor} är på tur.`}</p>
        : (
          <>
            <p>Din tur</p>
            <p className="saker-text">{challenge.text}</p>
            {stage === 'ready' && duration(challenge) && <p>{duration(challenge)}</p>}
            {stage === 'ready' && <button className="saker-knapp nasta" onClick={begin}>Starta klockan</button>}
            {stage === 'running' && (challenge.hold
              ? <EndButton key="missed" label="Jag missade" onClick={missed} />
              : <EndButton key="stop" label="Stopp" onClick={stop} />)}
            {stage === 'result' && <Result bet={bet} />}
          </>
        )}
    </div>
  )
}
