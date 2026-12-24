import { Icon } from './Icon'

// TV:ns marginalsymboler ovanför QR-koden (beslut 2026-12-24, #441). Vad ett tryck skulle göra på den
// gemensamma skärmen är inte beslutat, så de är bilder och inga knappar.
export function TvSymboler() {
  return (
    <div className="tv-symboler">
      <span role="img" aria-label="Misstankar" title="Misstankar"><Icon name="search" /></span>
      <span role="img" aria-label="Gissning" title="Gissning"><Icon name="letter" /></span>
    </div>
  )
}
