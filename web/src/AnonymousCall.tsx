import { useEffect, useState } from 'react'
import { Icon } from './Icon'
import { CallSoundButton } from './CallSoundButton'
import { beep, enableBell } from './sound'
import { useCallVoice } from './useCallVoice'
import type { CallSound } from './callVoice'
import './anonymousCall.css'

// Anonymt tips på mobilen (#323). Skärmen ser ut som ett samtal och visar aldrig vem som ringer.
export function CallView({ answered, message, sound, onAnswer, onSound, onHangup }: {
  answered: boolean
  message: string
  sound?: CallSound
  onAnswer: () => void
  /** Finns när meddelandet har ett röstklipp med samma ord. */
  onSound?: () => void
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
      {!answered && (
        <div className="anonymous-call-buttons">
          <button type="button" className="call-decline" aria-label="Lägg på" disabled><Icon name="phone" /></button>
          <button type="button" className="call-answer" aria-label="Svara" onClick={onAnswer}><Icon name="phone" /></button>
        </div>
      )}
      {answered && <>
        <p className="anonymous-call-message">{message}</p>
        {onSound && <CallSoundButton sound={sound} onClick={onSound} />}
        {onHangup && <button type="button" className="call-decline nasta" aria-label="Lägg på" onClick={onHangup}><Icon name="phone" /></button>}
      </>}
    </section>
  )
}

// Ringer och vibrerar tills svar. Trycket på gröna luren startar rösten direkt (#1224): först en kort tystnad,
// så att mobilen hinner till örat, och sedan meddelandet.
export function AnonymousCall({ message, clip, onHangup }: { message: string, clip?: string, onHangup?: () => void }) {
  const [answered, setAnswered] = useState(false)
  const { voice, sound } = useCallVoice()

  useEffect(() => {
    if (answered) return
    const ring = () => {
      navigator.vibrate?.([400, 200, 400])
      beep([440], 0.4)
    }
    ring()
    const timer = window.setInterval(ring, 2000)
    return () => window.clearInterval(timer)
  }, [answered])

  const say = () => { if (clip) voice.play(['samtal-lyft', ...clip.split('+')]) }

  return (
    <CallView
      answered={answered}
      message={message}
      sound={sound}
      onAnswer={() => {
        enableBell()
        say()
        setAnswered(true)
      }}
      onSound={clip ? () => { if (sound.playing) voice.stop(); else say() } : undefined}
      onHangup={onHangup}
    />
  )
}
