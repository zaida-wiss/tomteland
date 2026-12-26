import { useEffect, useReducer, useRef } from 'react'
import { Icon } from './Icon'
import { ReadAloud } from './ReadAloud'
import { ReadyCall } from './ReadyCall'
import { beep, enableBell } from './sound'
import { start, step, type CallState } from './callSequence'
import './anonymousCall.css'

// Anonymt tips på mobilen (#323). Skärmen ser ut som ett samtal och visar aldrig vem som ringer.
export function CallView({ state, message, clip, onAnswer, onReady, onHangup }: {
  state: CallState
  message: string
  /** Röstklippet med samma ord som meddelandet. */
  clip?: string
  onAnswer: () => void
  onReady: () => void
  onHangup?: () => void
}) {
  return (
    <section className="anonymous-call" aria-live="polite">
      <svg className="anonymous-call-avatar" role="img" aria-label="Tomteluva" viewBox="0 0 64 64" width="96" height="96">
        <path d="M8 56 L32 8 L56 56 Z" fill="#c62828" />
        <circle cx="32" cy="8" r="6" fill="#ffffff" />
        <rect x="6" y="52" width="52" height="8" rx="4" fill="#ffffff" />
      </svg>
      <h2>Anonym Nisse ringer</h2>
      {state.phase === 'ringing' && (
        <div className="anonymous-call-buttons">
          <button type="button" className="call-decline" aria-label="Lägg på" disabled><Icon name="phone" /></button>
          <button type="button" className="call-answer" aria-label="Svara" onClick={onAnswer}><Icon name="phone" /></button>
        </div>
      )}
      {state.phase === 'waiting' && (
        <ReadyCall label="Jag är redo" onReady={onReady} />
      )}
      {state.phase === 'message' && <>
        <p className="anonymous-call-message">{message}</p>
        {clip && <ReadAloud clip={clip} />}
        {onHangup && <button type="button" className="call-decline nasta" aria-label="Lägg på" onClick={onHangup}><Icon name="phone" /></button>}
      </>}
    </section>
  )
}

// Tiderna och ljuden: ringer och vibrerar tills svar, sedan paus, småljud och meddelande.
export function AnonymousCall({ message, clip, onHangup }: { message: string, clip?: string, onHangup?: () => void }) {
  const [state, dispatch] = useReducer(step, undefined, start)
  const cuedOnce = useRef(false)

  useEffect(() => {
    if (state.phase !== 'ringing') return
    const ring = () => {
      navigator.vibrate?.([400, 200, 400])
      beep([440], 0.4)
    }
    ring()
    const timer = window.setInterval(ring, 2000)
    return () => window.clearInterval(timer)
  }, [state.phase])

  useEffect(() => {
    if (state.phase !== 'answered' && state.phase !== 'waiting') return
    const timer = window.setInterval(() => dispatch({ type: 'tick', ms: 100 }), 100)
    return () => window.clearInterval(timer)
  }, [state.phase])

  useEffect(() => {
    if (state.cued && !cuedOnce.current) {
      cuedOnce.current = true
      beep([880], 0.2)
    }
  }, [state.cued])

  return (
    <CallView
      state={state}
      message={message}
      clip={clip}
      onAnswer={() => {
        enableBell()
        dispatch({ type: 'answer' })
      }}
      onReady={() => dispatch({ type: 'ready' })}
      onHangup={onHangup}
    />
  )
}
