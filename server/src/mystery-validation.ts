import type { Mystery } from './mystery.js'
import { CALLS, possibilities, type Choices, type Field } from './clues.js'

export type Failure = { ok: false, rule: string, round?: number, block?: string }

// Varje ledtråd utesluter kandidater. Lösningen är det som står kvar (docs/specs/MYSTERY_VALIDATOR_SPEC.md).
export type Context = { hints: string[], profiles: { player: string, hint?: string }[] }

export function validateMystery(mystery: Mystery, choices: Choices, context?: Context): Failure | { ok: true } {
  const fields = Object.keys(choices) as Field[]
  if (fields.some(field => !choices[field].includes(mystery.solution[field]))) return { ok: false, rule: 'solution' }
  const { clues, calls, order } = mystery
  for (const [index, call] of calls.entries()) {
    const round = index + 1
    if (!call.length) return { ok: false, rule: 'reference', round }
    for (const block of call) {
      const clue = clues[block]
      // Varje ledtråd måste minska misstanken mot någon.
      if (!clue || !fields.includes(clue.field) || !clue.out.length || clue.out.some(value => !choices[clue.field].includes(value))) {
        return { ok: false, rule: 'reference', block, round }
      }
      if (clue.out.includes(mystery.solution[clue.field])) return { ok: false, rule: 'contradiction', block, round }
    }
  }
  // A personality hint is only allowed when at least two players share it.
  if (context?.hints.includes(mystery.side) &&
    context.profiles.filter(profile => profile.hint === mystery.side).length < 2) {
    return { ok: false, rule: 'personality-unique', block: mystery.side }
  }
  // Var och en har nio egna samtal (#1266).
  const players = mystery.relations.map(relation => relation.player)
  const complete = (own?: number[]) => own?.length === CALLS && new Set(own).size === CALLS
  if (players.some(player => !complete(order[player]))) return { ok: false, rule: 'unfair-distribution' }
  const own = players.map(player => order[player]!)
  if (own.some(indexes => indexes.some(index => !calls[index]))) return { ok: false, rule: 'reference' }
  const heard = (indexes: number[]) => indexes.flatMap(index => calls[index]!.map(id => clues[id]!))
  // Också om alla delar allt före sitt sista samtal står flera lösningar kvar, och runt sjätte minispelet många.
  const early = (count: number) => possibilities(choices, own.flatMap(indexes => heard(indexes.slice(0, count))))
  if (early(CALLS - 1) < 2) return { ok: false, rule: 'early-solution', round: CALLS - 1 }
  if (early(5) < 10) return { ok: false, rule: 'early-solution', round: 5 }
  // Var och en löser mysteriet med sina egna.
  if (own.some(indexes => possibilities(choices, heard(indexes)) !== 1)) return { ok: false, rule: 'unsolvable', round: CALLS }
  return { ok: true }
}
