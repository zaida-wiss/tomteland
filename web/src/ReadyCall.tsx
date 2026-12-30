import { Icon } from './Icon'
import { ReadAloud } from './ReadAloud'
import './readyCall.css'

// Den gröna knappen med bock och text betyder redo eller klar (#967). Luren används bara för samtal.
export function ReadyButton({ text, disabled, className, describedBy, onClick }: { text: string, disabled?: boolean, className?: string, describedBy?: string, onClick: () => void }) {
  return <button type="button" className={className ? `ready-call nasta ${className}` : 'ready-call nasta'} disabled={disabled} aria-describedby={describedBy} onClick={onClick}><Icon name="use" />{text}</button>
}

// Rösten för att starta utan dem man väntar på, likadan inför ett minispel och i kameravyn (#1302).
export function StartaAnda({ disabled, onClick }: { disabled?: boolean, onClick: () => void }) {
  return <button type="button" disabled={disabled} onClick={onClick}>Starta ändå</button>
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
