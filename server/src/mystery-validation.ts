import type { Mystery } from './mystery.js'
import { CALLS, possibilities, type Choices, type Field } from './clues.js'

export type Failure = { ok: false, rule: string, round?: number, block?: string }

// Varje ledtråd utesluter kandidater. Lösningen är det som står kvar (docs/specs/MYSTERY_VALIDATOR_SPEC.md).
export type Context = { hints: string[], profiles: { player: string, hint?: string }[] }

export function validateMystery(mystery: Mystery, choices: Choices, context?: Context): Failure | { ok: true } {
  const fields = Object.keys(choices) as Field[]
  if (fields.some(field => !choices[field].includes(mystery.solution[field]))) return { ok: false, rule: 'solution' }
  const { calls, order } = mystery
  if (calls.length !== CALLS) return { ok: false, rule: 'reference' }
  for (const [index, call] of calls.entries()) {
    const round = index + 1
    if (!call.length) return { ok: false, rule: 'reference', round }
    for (const { id: block, field, out } of call) {
      // Varje ledtråd måste minska misstanken mot någon.
      if (!fields.includes(field) || !out.length || out.some(value => !choices[field].includes(value))) {
        return { ok: false, rule: 'reference', block, round }
      }
      if (out.includes(mystery.solution[field])) return { ok: false, rule: 'contradiction', block, round }
    }
  }
  // A personality hint is only allowed when at least two players share it.
  if (context?.hints.includes(mystery.side) &&
    context.profiles.filter(profile => profile.hint === mystery.side).length < 2) {
    return { ok: false, rule: 'personality-unique', block: mystery.side }
  }
  // Alla får samma ledtrådar, var och en en gång, och den sista kommer sist för alla.
  const players = mystery.relations.map(relation => relation.player)
  const fair = (own?: number[]) => own?.length === CALLS && own[CALLS - 1] === CALLS - 1 && new Set(own).size === CALLS
    && own.slice(0, 5).every(index => index >= 0 && index < 5) && own.slice(5).every(index => index >= 5 && index < CALLS)
  if (players.some(player => !fair(order[player]))) return { ok: false, rule: 'unfair-distribution' }
  // Också om alla delar allt före sista varvet står flera lösningar kvar, och runt sjätte minispelet många.
  if (possibilities(choices, calls.slice(0, CALLS - 1).flat()) < 2) return { ok: false, rule: 'early-solution', round: CALLS - 1 }
  if (possibilities(choices, calls.slice(0, 5).flat()) < 10) return { ok: false, rule: 'early-solution', round: 5 }
  if (possibilities(choices, calls.flat()) !== 1) return { ok: false, rule: 'unsolvable', round: CALLS }
  return { ok: true }
}
