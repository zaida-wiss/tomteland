import type { Side } from './sway'

// Skridskoloppet (#1143): tre steg inför loppet som går vidare av sig själva, utan att man rör mobilen.
export const STEPS = [
  { icon: '👋', text: 'Rör på dig' },
  { icon: '➡', text: 'Arm och ben åt höger' },
  { icon: '⬅', text: 'Arm och ben åt vänster' }
]
/** Så länge innan tipset visas, och så länge innan steget släpps förbi. */
const HINT = 8000
const GIVE_UP = 20000

export function createSteps() {
  let step = 0, since: number | undefined
  function update(time: number, { seen, stroke }: { seen: boolean, stroke?: Side }) {
    since ??= time
    const done = step === 0 ? seen : step === 1 ? stroke === 'right' : step === 2 && stroke === 'left'
    // Utan att någon syns går det inte att börja. Kanterna däremot får aldrig spärra vägen.
    if (step < STEPS.length && (done || step > 0 && time - since >= GIVE_UP)) { step++; since = time }
    const hint = step < STEPS.length && time - since >= HINT
      ? step === 0 ? 'Tänd en lampa och se till att du syns.' : 'Sträck ut armen och benet längre åt sidan.'
      : undefined
    return { step, hint }
  }
  return { update }
}
