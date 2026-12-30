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
