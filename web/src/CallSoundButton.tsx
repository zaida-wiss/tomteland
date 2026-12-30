import { Icon } from './Icon'
import type { CallSound } from './callVoice'

// Ljudknappen i ett samtal (#1224): hör rösten igen, hur många gånger man vill.
export function CallSoundButton({ sound, onClick }: { sound?: CallSound, onClick: () => void }) {
  const label = sound?.playing ? 'Stoppa uppläsning' : 'Läs upp'
  return (
    <div className="read-aloud">
      <small>Använd hörlurar så att andra inte hör.</small>
      <button type="button" onClick={onClick} aria-label={label} title={label}><Icon name={sound?.playing ? 'stop' : 'sound'} /></button>
      {sound?.failed && <small role="status">Kunde inte spela upp. Läs texten på skärmen.</small>}
    </div>
  )
}
