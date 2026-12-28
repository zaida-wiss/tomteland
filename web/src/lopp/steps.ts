import type { Side } from './sway'

// Skridskoloppen (#1143, #1159): gröna steg före start som går vidare av sig själva, utan att man rör mobilen.
export type StepId = 'mitt' | 'armar' | 'hoppa' | 'ducka' | 'vanster' | 'hoger'
export type Step = { id: StepId, icon: string, text: string }

const START: Step[] = [
  { id: 'mitt', icon: '🧍', text: 'Ställ dig på strecket i mitten' },
  { id: 'armar', icon: '🙆', text: 'Armbågarna ut från kroppen' }
]
export const LOPP_STEPS: Step[] = [...START, { id: 'hoger', icon: '➡', text: 'Arm och ben åt höger' }, { id: 'vanster', icon: '⬅', text: 'Arm och ben åt vänster' }]
export const HINDER_STEPS: Step[] = [...START,
  { id: 'hoppa', icon: '⤴', text: 'Hoppa över det gröna strecket' }, { id: 'ducka', icon: '⤵', text: 'Ducka under det gula strecket' },
  { id: 'vanster', icon: '⬅', text: 'Stanna länge till vänster' }, { id: 'hoger', icon: '➡', text: 'Stanna länge till höger' }]

/** Så länge innan tipset visas. */
const HINT = 8000
/** Så länge innan steget släpps förbi: inställningen snabbt, rörelserna senare. */
const GIVE_UP: Partial<Record<StepId, number>> = { mitt: 6000, armar: 8000 }
const LONG = 20000
const HINTS: Record<StepId, string> = {
  mitt: 'Tänd en lampa och se till att du syns.', armar: 'Gå ett steg bakåt eller närmare.',
  hoppa: 'Hoppa lite högre, eller sträck upp dig.', ducka: 'Huka lite djupare.',
  vanster: 'Luta dig längre åt sidan och stanna kvar.', hoger: 'Luta dig längre åt sidan och stanna kvar.'
}
/** Sägs när inställningen släpps förbi, så att ingen undrar. */
const NOTES: Partial<Record<StepId, string>> = { mitt: 'Vi använder det som syns, till exempel överkroppen.', armar: 'Vi använder ett vanligt mått på strecken.' }

export function createSteps(steps: Step[]) {
  let step = 0, since: number | undefined, note: string | undefined
  function update(time: number, seen: boolean, done: StepId[]) {
    since ??= time
    const id = steps[step]?.id
    if (id) {
      const made = done.includes(id)
      // Utan att någon syns går det inte att börja. Inget annat steg får spärra vägen.
      if (step === 0 && !seen && !made) since = time
      const gaveUp = !made && time - since >= (GIVE_UP[id] ?? LONG)
      if (made || gaveUp || step === 0 && seen && time - since >= (GIVE_UP.mitt ?? LONG)) {
        note = gaveUp ? NOTES[id] : undefined
        step++
        since = time
      }
    }
    const now = steps[step]?.id
    const hint = now && time - since >= HINT ? HINTS[now] : undefined
    return { step, hint, note }
  }
  return { update }
}

/** Så länge ute på en sida innan det blir en sväng. Ett skär är kortare. */
export const TURN_HOLD = 1200

export function createTurn() {
  let side: Side = 'mid', since = 0, turned = false
  function update(time: number, now: Side): { charge: number, side?: Side, turn?: 'left' | 'right' } {
    if (now !== side) { side = now; since = time; turned = false }
    if (side === 'mid') return { charge: 0 }
    const charge = Math.min(1, (time - since) / TURN_HOLD)
    if (!charge) return { charge }
    const turn = charge === 1 && !turned ? side : undefined
    if (turn) turned = true
    return { charge, side, ...turn && { turn } }
  }
  return { update }
}
