import { Icon } from './Icon'
import { ReadAloud } from './ReadAloud'
import './readyCall.css'

// Den gröna knappen med bock och text betyder redo eller klar (#967). Luren används bara för samtal.
export function ReadyButton({ text, disabled, className, onClick }: { text: string, disabled?: boolean, className?: string, onClick: () => void }) {
  return <button type="button" className={className ? `ready-call nasta ${className}` : 'ready-call nasta'} disabled={disabled} onClick={onClick}><Icon name="use" />{text}</button>
}

// Redo före ett minispel, med ljudknappen bredvid (#790).
export function ReadyCall({ onReady }: { onReady: () => void }) {
  return (
    <div className="ready-row">
      <ReadyButton text="Redo" onClick={onReady} />
      <ReadAloud clip="redo-knapp" shared />
    </div>
  )
}
