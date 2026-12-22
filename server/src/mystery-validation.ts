import type { Mystery } from './mystery.js'
import type { Solution } from './story-blocks.js'

type Choices = Record<keyof Solution, string[]>
export type Failure = { ok: false, rule: string, round?: number, block?: string }

// This catalogue expresses independent choices and direct facts. A field
// remains open until its first verifiable observation, unless only one
// choice was possible to begin with. Rumours never restrict the search.
export type Context = { hints: string[], profiles: { player: string, hint?: string }[] }

export function validateMystery(mystery: Mystery, choices: Choices, context?: Context): Failure | { ok: true } {
  const fields = Object.keys(choices) as (keyof Solution)[]
  if (fields.some(field => !choices[field].includes(mystery.solution[field]))) return { ok: false, rule: 'solution' }
  const shared = new Set(fields.filter(field => choices[field].length === 1))
  const pooled = new Set(shared)
  for (const clue of mystery.clues) {
    const { field, value, round, id: block } = clue
    if (!fields.includes(field) || !choices[field].includes(value) || !Number.isInteger(round) || round < 1 || round > 10) {
      return { ok: false, rule: 'reference', block, round }
    }
    if (clue.kind !== 'fact') continue
    if (mystery.solution[field] !== value) return { ok: false, rule: 'contradiction', block, round }
    if (clue.audience === 'shared') shared.add(field)
    if (round < 10) pooled.add(field)
  }
  // A personality hint is only allowed when at least two players share it.
  if (context?.hints.includes(mystery.side) &&
    context.profiles.filter(profile => profile.hint === mystery.side).length < 2) {
    return { ok: false, rule: 'personality-unique', block: mystery.side }
  }
  const unfair = unfairlyShared(mystery)
  if (unfair) return unfair
  if (pooled.size === fields.length) return { ok: false, rule: 'early-solution', round: 9 }
  if (shared.size < fields.length) return { ok: false, rule: 'missing-shared-fact', round: 10 }
  return { ok: true }
}

// Every participant must get each individual observation exactly once.
function unfairlyShared(mystery: Mystery): Failure | undefined {
  const players = mystery.relations.map(relation => relation.player)
  const individual = mystery.clues.filter(clue => clue.audience === 'individual')
  for (const { id, round } of individual) {
    const recipients = individual.filter(clue => clue.id === id).map(clue => clue.recipient)
    if (players.some(player => recipients.filter(r => r === player).length !== 1) ||
      recipients.length !== players.length) {
      return { ok: false, rule: 'unfair-distribution', block: id, round }
    }
  }
}
