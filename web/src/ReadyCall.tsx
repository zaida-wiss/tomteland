import { Icon } from './Icon'
import { ReadAloud } from './ReadAloud'
import './readyCall.css'

// Gröna luren är den enda Redo-signalen (#790), med ljudknappen bredvid. Namnet syns inte, det läses upp.
export function ReadyCall({ label, onReady }: { label: string, onReady: () => void }) {
  return (
    <div className="ready-row">
      <button type="button" className="ready-call nasta" aria-label={label} title={label} onClick={onReady}><Icon name="phone" /></button>
      <ReadAloud clip="redo-luren" shared />
    </div>
  )
}
