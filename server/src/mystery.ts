import { MAX_PLAYERS, MIN_PLAYERS } from './limits.js'
import { validateMystery, type Failure } from './mystery-validation.js'
import { randomInt } from 'node:crypto'
import { NISSE_IDS } from './nisseTexter.js'
import type { Catalogue, ClueTemplate, Pack, Solution, Tone } from './story-blocks.js'

export type { Tone }

type Config = { tone: Tone, profiles: { player: string, hint?: string, child?: boolean }[] }
type Clue = ClueTemplate & { value: string, recipient?: string }
export type Mystery = Readonly<{
  packId: string
  tone: Tone
  event: Pack['event']
  clues: Clue[]
  relations: { player: string, villager: string, role: string }[]
  plan: [
    { at: 'intro', block: string },
    { at: 'round-2', block: string },
    { after: 1, block: string, speaker: string },
    { after: 6, motives: string[] },
    { after: 10, block: string }
  ]
  villagers: string[]
  reporter: string
  side: string
  solution: Readonly<Solution>
}>
type Result = { ok: true, mystery: Mystery } | Failure

function distinct(ids: string[]) {
  return ids.length > 0 && ids.every(id => id.trim().length > 0) && new Set(ids).size === ids.length
}

function complete(pack: Pack) {
  return pack.alarm.trim() && pack.finale.trim() &&
    [pack.villagers, pack.roles, pack.items, pack.places, pack.motives, pack.sides,
      pack.clues.map(clue => clue.id)].every(distinct)
}

export function createMystery(catalogue: Catalogue, { tone, profiles }: Config,
  draw: (size: number) => number = randomInt): Result {
  const players = profiles.map(p => p.player)
  if (players.length < MIN_PLAYERS || players.length > MAX_PLAYERS || !distinct(players)) return { ok: false, rule: 'participants' }
  if (!catalogue.intro.trim() || !distinct(catalogue.packs.map(p => p.id))) return { ok: false, rule: 'catalogue' }
  const pick = <T>(options: T[]) => options[draw(options.length)]
  // Med barn i spelet lottas aldrig mord, oavsett ton (#1133).
  const noMurder = profiles.some(p => p.child)
  const compatible = catalogue.packs.filter(pack => pack.tone === tone && complete(pack) && !(noMurder && pack.event === 'murder'))
  if (!compatible.length) return { ok: false, rule: 'no-pack' }
  const pack = pick(compatible)
  const solution = {
    culprit: pick(NISSE_IDS as string[]), item: pick(pack.items),
    place: pick(pack.places), motive: pick(pack.motives)
  }
  const candidates = {
    culprit: [...NISSE_IDS], item: pack.items, place: pack.places, motive: pack.motives
  }
  const clues = pack.clues.flatMap<Clue>(template => {
    const value = template.kind === 'fact' ? solution[template.field] : pick(candidates[template.field])
    if (template.audience === 'shared') return [{ ...template, value }]
    return profiles.map(({ player }) => ({ ...template, value, recipient: player }))
  })
  const reporter = pick(pack.villagers)
  const sharedHints = pack.hints.filter(id => profiles.filter(profile => profile.hint === id).length >= 2)
  const side = pick(sharedHints.length ? sharedHints : pack.sides)
  const mystery: Mystery = {
    tone, packId: pack.id, event: pack.event,
    villagers: [...pack.villagers], reporter, side, solution, clues,
    relations: profiles.map(({ player }) => ({ player, villager: pick(pack.villagers), role: pick(pack.roles) })),
    plan: [
      { at: 'intro', block: catalogue.intro },
      { at: 'round-2', block: side },
      { after: 1, block: pack.alarm, speaker: reporter },
      { after: 6, motives: [...pack.motives] },
      { after: 10, block: pack.finale }
    ]
  }
  const validation = validateMystery(mystery, candidates, { hints: pack.hints, profiles })
  return validation.ok ? { ok: true, mystery } : validation
}
