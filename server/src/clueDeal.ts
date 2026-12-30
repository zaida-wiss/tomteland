// Vem som får vilken ledtråd, och vad en spelare redan har hört (#904).
import type { GameView } from '@tomteland/shared'
import { CALLS, PSST, clueClip, clueText, confirmations, type Clue } from './clues.js'
import type { Game } from './engine.js'

/** Ett av de nio samtalen efter sitt nummer, eller en bekräftelse efter sitt ID. */
export type Ref = number | string

export function clues(game: Game, ref: Ref): Clue[] {
  const mystery = game.mystery!
  return typeof ref === 'number' ? mystery.calls[ref]! : confirmations(mystery).filter(clue => clue.id === ref)
}

export function spoken(game: Game, ref: Ref) {
  const own = clues(game, ref)
  return { message: `${PSST} ${clueText(own)}`, clip: clueClip(own) }
}

// Spelarens fria samtal nummer k (0–8), i hens egen ordning.
export const freeRef = (game: Game, player: string, k: number): Ref | undefined => game.mystery?.order?.[player]?.[k]

// Identisk köpt information når högst 2, 4 eller 6 spelare (MYSTERY_SPEC, spridningsgränsen).
const limit = (players: number) => players <= 10 ? 2 : players <= 20 ? 4 : 6

/** Vad nästa köpta samtal säger: en ledtråd i förväg, aldrig den sista, annars något redan uteslutet. */
export function clueForSale(game: Game, player: string): Ref | undefined {
  const order = game.mystery?.order?.[player]
  if (!order) return
  const own = game.bought?.[player] ?? []
  const free = (ref: Ref) => !own.includes(ref)
    && Object.values(game.bought ?? {}).filter(refs => refs.includes(ref)).length < limit(game.players.length)
  const dealt = game.tips?.filter(tip => tip.player === player).length ?? 0
  const early = order.slice(dealt, CALLS - 1).find(free)
  if (early !== undefined) return early
  const spare = confirmations(game.mystery!).map(clue => clue.id)
  // Olika spelare börjar på olika ställen i listan.
  const start = game.players.indexOf(player)
  return spare.map((_, i) => spare[(start + i) % spare.length]!).find(free)
}

// Identisk köpt information, räknat bland de andra (spridningsgränsen).
const holders = (game: Game, player: string, ref: Ref) =>
  Object.entries(game.bought ?? {}).filter(([other, refs]) => other !== player && refs.includes(ref)).length

/** Tjuvkika (#497): den valdas nyaste ledtråd som ger något nytt, aldrig den sista (MYSTERY_SPEC, lösbarheten). */
export function clueToPeek(game: Game, player: string, target: string): Ref | undefined {
  const heard = heardRefs(game, target)
  const log = (game.clueLog?.[target] ?? []).filter(ref => heard.includes(ref))
  const oldestFirst = [...heard.filter(ref => !log.includes(ref)), ...log]
  const mine = new Set([...heardRefs(game, player), ...game.bought?.[player] ?? []].flatMap(ref => clues(game, ref).map(clue => clue.id)))
  return oldestFirst.reverse().find(ref => ref !== CALLS - 1
    && clues(game, ref).some(clue => !mine.has(clue.id))
    && holders(game, player, ref) < limit(game.players.length))
}

function heardRefs(game: Game, player: string): Ref[] {
  if (!game.mystery?.calls) return []
  const call = game.calls?.[player]
  const free = (game.tips ?? []).filter(tip => tip.player === player && tip.answered)
    .map(tip => freeRef(game, player, tip.text))
  const bought = (game.bought?.[player] ?? []).filter(ref => !(call && !call.done && call.clue === ref))
  return [...new Set([...free, ...bought])].filter(ref => ref !== undefined)
}

export const heardSentences = (game: Game, player: string) => heardRefs(game, player).flatMap(ref => clues(game, ref))

/** Ledtrådarna spelaren har lagt på luren efter, med vad de utesluter. Bara till spelaren själv. */
export function heardClues(game: Game, player: string): NonNullable<GameView['clues']> {
  return heardRefs(game, player).map(ref => {
    const own = clues(game, ref)
    const out: NonNullable<GameView['clues']>[number]['out'] = {}
    for (const clue of own) out[clue.field] = [...new Set([...out[clue.field] ?? [], ...clue.out])]
    return { id: String(ref), text: clueText(own), out }
  })
}
