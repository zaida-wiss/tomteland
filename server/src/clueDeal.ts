// Vem som får vilken ledtråd, och vad en spelare redan har hört (#904).
import type { GameView } from '@tomteland/shared'
import { CALLS, PSST, clueClip, clueText, type Clue } from './clues.js'
import type { Game } from './engine.js'

/** Ett fritt samtal efter sin plats i mysteriets lista, eller en köpt mening efter sitt ID. */
export type Ref = number | string

/** Meningarna i ett samtal. Det spelaren redan har köpt sägs inte igen. */
export function clues(game: Game, ref: Ref, player: string): Clue[] {
  const mystery = game.mystery!
  if (typeof ref === 'string') return mystery.clues[ref] ? [mystery.clues[ref]] : []
  const bought = game.bought?.[player] ?? []
  return (mystery.calls[ref] ?? []).filter(id => !bought.includes(id)).map(id => mystery.clues[id]!)
}

export function spoken(game: Game, ref: Ref, player: string) {
  const own = clues(game, ref, player)
  return { message: `${PSST} ${clueText(own)}`, clip: clueClip(own) }
}

// Spelarens fria samtal nummer k (0–8), i hens egen ordning.
export const freeRef = (game: Game, player: string, k: number): Ref | undefined => game.mystery?.order?.[player]?.[k]

// Identisk köpt information når högst 2, 4 eller 6 spelare (MYSTERY_SPEC, spridningsgränsen).
const limit = (players: number) => players <= 10 ? 2 : players <= 20 ? 4 : 6

/**
 * Vad nästa köpta samtal säger: en mening ur ett kommande eget samtal, som då har kvar minst en egen att säga.
 * Föremålet i det sista samtalet säljs aldrig. Finns inget nytt säljs inget samtal (ägaren 2026-12-30).
 */
export function clueForSale(game: Game, player: string): Ref | undefined {
  const order = game.mystery?.order?.[player]
  if (!order) return
  const reached = (id: string) => Object.values(game.bought ?? {}).filter(refs => refs.includes(id)).length
  const dealt = game.tips?.filter(tip => tip.player === player).length ?? 0
  for (let call = dealt; call < CALLS; call++) {
    const left = clues(game, order[call]!, player)
    if (left.length < 2) continue
    const clue = left.find(c => !(call === CALLS - 1 && c.field === 'item') && reached(c.id) < limit(game.players.length))
    if (clue) return clue.id
  }
}

function heardRefs(game: Game, player: string): Ref[] {
  if (!game.mystery?.calls) return []
  const call = game.calls?.[player]
  const free = (game.tips ?? []).filter(tip => tip.player === player && tip.answered)
    .map(tip => freeRef(game, player, tip.text))
  const bought = (game.bought?.[player] ?? []).filter(ref => !(call && !call.done && call.clue === ref))
  return [...new Set([...free, ...bought])].filter(ref => ref !== undefined)
}

export const heardSentences = (game: Game, player: string) => heardRefs(game, player).flatMap(ref => clues(game, ref, player))

/** Ledtrådarna spelaren har lagt på luren efter, med vad de utesluter. Bara till spelaren själv. */
export function heardClues(game: Game, player: string): NonNullable<GameView['clues']> {
  return heardRefs(game, player).map(ref => {
    const own = clues(game, ref, player)
    const out: NonNullable<GameView['clues']>[number]['out'] = {}
    for (const clue of own) out[clue.field] = [...new Set([...out[clue.field] ?? [], ...clue.out])]
    return { id: String(ref), text: clueText(own), out }
  })
}
