import type { Mystery } from './mystery.js'
import type { Solution } from './story-blocks.js'

type Choices = Record<keyof Solution, string[]>
export type Failure = { ok: false, rule: string, round?: number, block?: string }

// This catalogue expresses independent choices and direct facts. A field
// remains open until its first verifiable observation, unless only one
// choice was possible to begin with. Rumours never restrict the search.
export function validateMystery(mystery: Mystery, choices: Choices): Failure | { ok: true } {
  const fields = Object.keys(choices) as (keyof Solution)[]
  const shared = new Set(fields.filter(field => choices[field].length === 1))
  const pooled = new Set(shared)
  for (const clue of mystery.clues) {
    const { field, value, round, id: block } = clue
    if (!fields.includes(field) || !choices[field].includes(value) || !Number.isInteger(round) || round < 1 || round > 5) {
      return { ok: false, rule: 'reference', block, round }
    }
    if (clue.kind !== 'fact') continue
    if (mystery.solution[field] !== value) return { ok: false, rule: 'contradiction', block, round }
    if (clue.audience === 'shared') shared.add(field)
    if (round < 5) pooled.add(field)
  }
  if (pooled.size === fields.length) return { ok: false, rule: 'early-solution', round: 4 }
  if (shared.size < fields.length) return { ok: false, rule: 'missing-shared-fact', round: 5 }
  return { ok: true }
}
