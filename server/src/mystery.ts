import { MAX_PLAYERS, MIN_PLAYERS } from './limits.js'
import { validateMystery, type Failure } from './mystery-validation.js'
import { randomInt } from 'node:crypto'
import { NISSE_IDS } from './nisseTexter.js'
import { createCalls, type Allergies, type Deal } from './clues.js'
import { drawEgenheter, storyEgenheter, type Egenheter } from './egenheter.js'
import type { Catalogue, Pack, Solution, Tone } from './story-blocks.js'

export type { Tone }

type Config = { tone: Tone, allergies?: Allergies, profiles: { player: string, hint?: string, child?: boolean }[] }
export type Mystery = Readonly<{
  packId: string
  tone: Tone
  event: Pack['event']
  /** Vilket mysterium det är (#1265). Saknas i sparade spel; då gäller sortens första. */
  story?: string
  /** Ledtrådarna och varje spelares nio samtal (#1266). */
  clues: Deal['clues']
  calls: Deal['calls']
  order: Deal['order']
  bank?: Deal['bank']
  /** Vem som har vilka egenheter i det här mysteriet (#1269, #1270). */
  egenheter?: Egenheter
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
    [pack.villagers, pack.roles, pack.items, pack.places, pack.motives, pack.sides].every(distinct)
}

export function createMystery(catalogue: Catalogue, { tone, profiles, allergies }: Config,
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
  // Ett mysterium med fast lösning lottar ingenting i den (#1275).
  const solution = pack.answer ?? { culprit: pick(NISSE_IDS as string[]), item: pick(pack.items), place: pick(pack.places), motive: pick(pack.motives) }
  const candidates = {
    culprit: [...NISSE_IDS], item: pack.items, place: pack.places, motive: pack.motives
  }
  const egenheter = pack.answer && pack.story ? storyEgenheter(pack.story) : drawEgenheter(NISSE_IDS, draw)
  const { clues, calls, order, bank } = createCalls(candidates, solution, players, draw, egenheter, allergies)
  const reporter = pick(pack.villagers)
  const sharedHints = pack.hints.filter(id => profiles.filter(profile => profile.hint === id).length >= 2)
  const side = pick(sharedHints.length ? sharedHints : pack.sides)
  const mystery: Mystery = {
    tone, packId: pack.id, event: pack.event, story: pack.story,
    villagers: [...pack.villagers], reporter, side, solution, clues, calls, order, bank, egenheter,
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
