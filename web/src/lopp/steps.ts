import type { Side } from './sway'

// Skridskoloppen (#1143, #1159): gröna steg före start som går vidare av sig själva, utan att man rör mobilen.
export type StepId = 'mitt' | 'armar' | 'hoppa' | 'ducka' | 'vanster' | 'hoger'
export type Step = { id: StepId, icon: string, text: string }
/** Vad som återstår, i ord, för Redo-knappen. */
const NAMES: Record<StepId, string> = { mitt: 'mitten', armar: 'armarna', hoppa: 'hoppa', ducka: 'ducka', vanster: 'vänster', hoger: 'höger' }

const START: Step[] = [
  { id: 'mitt', icon: '🧍', text: 'Ställ dig på strecket i mitten' },
  { id: 'armar', icon: '🙆', text: 'Armbågarna ut från kroppen' }
]
export const LOPP_STEPS: Step[] = [...START, { id: 'hoger', icon: '➡', text: 'Höger hand och vänster ben ut ur rutan' }, { id: 'vanster', icon: '⬅', text: 'Vänster hand och höger ben ut ur rutan' }]
export const HINDER_STEPS: Step[] = [...START,
  { id: 'hoppa', icon: '⤴', text: 'Hoppa upp i rutan med fötterna' }, { id: 'ducka', icon: '⤵', text: 'Ducka ner i rutan med huvudet' },
  { id: 'vanster', icon: '⬅', text: 'Sväng: arm och ben ut åt vänster' }, { id: 'hoger', icon: '➡', text: 'Sväng: arm och ben ut åt höger' }]

/** Så länge innan tipset visas. */
const HINT = 8000
/** Så länge innan inställningen släpps förbi. Rörelsestegen är obligatoriska och går aldrig vidare av sig själva. */
const GIVE_UP: Partial<Record<StepId, number>> = { mitt: 6000, armar: 8000 }
const HINTS: Record<StepId, string> = {
  mitt: 'Tänd en lampa och se till att du syns.', armar: 'Gå ett steg bakåt eller närmare.',
  hoppa: 'Hoppa lite högre, eller sträck upp dig.', ducka: 'Huka lite djupare.',
  // Små barn når ut om de går närmare, och det går bra eftersom de är kortare.
  vanster: 'Sträck längre ut. Når du inte ut? Gå närmare.', hoger: 'Sträck längre ut. Når du inte ut? Gå närmare.'
}
/** Sägs när inställningen släpps förbi, så att ingen undrar. */
const NOTES: Partial<Record<StepId, string>> = { mitt: 'Vi använder det som syns, till exempel överkroppen.', armar: 'Vi använder ett vanligt mått på rutan.' }

export function createSteps(steps: Step[], from = 0) {
  let step = from, since: number | undefined, note: string | undefined
  function update(time: number, seen: boolean, done: StepId[]) {
    since ??= time
    const id = steps[step]?.id
    if (id) {
      const made = done.includes(id)
      // Utan att någon syns går det inte att börja. Inget annat steg får spärra vägen.
      if (step === 0 && !seen && !made) since = time
      const gaveUp = !made && time - since >= (GIVE_UP[id] ?? Infinity)
      if (made || gaveUp || step === 0 && seen && time - since >= GIVE_UP.mitt!) {
        note = gaveUp ? NOTES[id] : undefined
        step++
        since = time
      }
    }
    const now = steps[step]?.id
    const hint = now && time - since >= HINT ? HINTS[now] : undefined
    // Inställningen går vidare av sig själv. Bara rörelserna återstår att klara.
    const remaining = steps.slice(step).filter(s => !GIVE_UP[s.id]).map(s => NAMES[s.id])
    return { step, hint, note, remaining }
  }
  return { update }
}

/** Så länge arm och ben ska vara åt samma sida för att det ska bli en sväng, så att ett skär inte svänger. */
export const TURN_HOLD = 400
/** Utan synliga ben räcker armen och tyngden, hållna längre. */
export const TURN_HOLD_ARM = 900

export function createTurn() {
  let side: Side = 'mid', since = 0, turned = false
  function update(time: number, now: Side, hold = TURN_HOLD): { charge: number, side?: Side, turn?: 'left' | 'right' } {
    if (now !== side) { side = now; since = time; turned = false }
    if (side === 'mid') return { charge: 0 }
    const charge = Math.min(1, (time - since) / hold)
    if (!charge) return { charge }
    const turn = charge === 1 && !turned ? side : undefined
    if (turn) turned = true
    return { charge, side, ...turn && { turn } }
  }
  return { update }
}
