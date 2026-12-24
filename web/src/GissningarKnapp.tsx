import { Icon } from './Icon'
import './gissning.css'

const EXPLANATION = 'Öppnas efter sjätte minispelet'

// Gissningsikonen i marginalen, på samma plats som övriga symboler. Före sjätte minispelet: grått lås,
// inaktiv, med förklaringen. Efter: gult öppet lås. Formen visar läget, inte bara färgen (krav 5).
export function GissningarKnapp({ open, onOpen, expanded, explanation = EXPLANATION, titta }: { open: boolean, onOpen?: () => void, expanded?: boolean, explanation?: string, titta?: string }) {
  if (!open) {
    return (
      <button type="button" className="gissningar-knapp gissningar-stangd" aria-disabled="true"
        aria-label={`Gissningar. ${explanation}`} title={`Gissningar. ${explanation}`}>
        <Icon name="lock" />
      </button>
    )
  }
  return (
    <button type="button" className={'gissningar-knapp gissningar-oppen' + (titta ? ' gissningar-titta' : '')}
      aria-label={titta ? `Gissningar. ${titta}` : 'Gissningar'} title={titta ? `Gissningar. ${titta}` : 'Gissningar'} aria-expanded={expanded} onClick={onOpen}>
      <Icon name="unlock" />
      {titta && <span className="titta-prick" aria-hidden="true" />}
    </button>
  )
}
