import { useEffect, useReducer, useRef } from 'react'
import { beep } from './sound'
import { start, step, type CallState } from './callSequence'

// Anonymt tips på mobilen (#323). Skärmen ser ut som ett samtal och visar aldrig vem som ringer.
export function CallView({ state, message, onAnswer, onReady }: {
  state: CallState
  message: string
  onAnswer: () => void
  onReady: () => void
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
          <button type="button" className="call-answer" aria-label="Svara" onClick={onAnswer}>📞</button>
          <button type="button" className="call-decline" aria-label="Lägg på" disabled>📵</button>
        </div>
      )}
      {state.phase === 'waiting' && (
        <button type="button" className="call-ready nasta" onClick={onReady}>Jag är redo</button>
      )}
      {state.phase === 'message' && <p className="anonymous-call-message">{message}</p>}
    </section>
  )
}

// Tiderna och ljuden: ringer och vibrerar tills svar, sedan paus, småljud och meddelande.
export function AnonymousCall({ message }: { message: string }) {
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
      onAnswer={() => dispatch({ type: 'answer' })}
      onReady={() => dispatch({ type: 'ready' })}
    />
  )
}
