import type { Side } from './sway'

// Skridskoloppet (#1143): tre steg inför loppet som går vidare av sig själva, utan att man rör mobilen.
export const STEPS = [
  { icon: '👋', text: 'Rör på dig' },
  { icon: '⬅', text: 'Gunga till vänster' },
  { icon: '➡', text: 'Gunga till höger' }
]
/** Så länge innan tipset visas, och så länge innan steget släpps förbi. */
const HINT = 8000
const GIVE_UP = 20000

export function createSteps() {
  let step = 0, since: number | undefined
  function update(time: number, { seen, side }: { seen: boolean, side: Side }) {
    since ??= time
    const done = step === 0 ? seen : step === 1 ? side === 'left' : step === 2 && side === 'right'
    // Utan att någon syns går det inte att börja. Kanterna däremot får aldrig spärra vägen.
    if (step < STEPS.length && (done || step > 0 && time - since >= GIVE_UP)) { step++; since = time }
    const hint = step < STEPS.length && time - since >= HINT
      ? step === 0 ? 'Tänd en lampa och se till att du syns.' : 'Gunga längre åt sidan, eller kom närmare.'
      : undefined
    return { step, hint }
  }
  return { update }
}
