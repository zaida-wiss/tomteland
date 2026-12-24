import { Icon } from './Icon'
import './gissning.css'

const EXPLANATION = 'Öppnas efter sjätte minispelet'

// Gissningsikonen i marginalen, på samma plats som övriga symboler. Före sjätte minispelet: grått lås,
// inaktiv, med förklaringen. Efter: gult öppet lås. Formen visar läget, inte bara färgen (krav 5).
export function GissningarKnapp({ open, onOpen }: { open: boolean, onOpen?: () => void }) {
  if (!open) {
    return (
      <button type="button" className="gissningar-knapp gissningar-stangd" aria-disabled="true"
        aria-label={`Gissningar. ${EXPLANATION}`} title={`Gissningar. ${EXPLANATION}`}>
        <Icon name="lock" />
      </button>
    )
  }
  return (
    <button type="button" className="gissningar-knapp gissningar-oppen" aria-label="Gissningar" title="Gissningar" onClick={onOpen}>
      <Icon name="unlock" />
    </button>
  )
}
