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
  // Det man redan har fått, också via Tjuvkika, säljs inte en gång till.
  const known = new Set(heardSentences(game, player).map(clue => clue.id))
  for (let call = dealt; call < CALLS; call++) {
    const left = clues(game, order[call]!, player)
    if (left.length < 2) continue
    const clue = left.find(c => !known.has(c.id) && !(call === CALLS - 1 && c.field === 'item') && reached(c.id) < limit(game.players.length))
    if (clue) return clue.id
  }
}

// Identisk köpt information, räknat bland de andra (spridningsgränsen).
const holders = (game: Game, player: string, ref: Ref) =>
  Object.entries(game.bought ?? {}).filter(([other, refs]) => other !== player && refs.includes(ref)).length

/** Tjuvkika (#497): den valdas nyaste ledtråd som ger något nytt, aldrig den sista (MYSTERY_SPEC, lösbarheten). */
export function clueToPeek(game: Game, player: string, target: string): Ref | undefined {
  const heard = heardRefs(game, target)
  const log = (game.clueLog?.[target] ?? []).filter(ref => heard.includes(ref))
  const oldestFirst = [...heard.filter(ref => !log.includes(ref)), ...log]
  const mine = new Set([...heardRefs(game, player), ...game.bought?.[player] ?? []].flatMap(ref => clues(game, ref, player).map(clue => clue.id)))
  const last = game.mystery?.order?.[target]?.[CALLS - 1]
  return oldestFirst.reverse().find(ref => ref !== last
    && clues(game, ref, target).some(clue => !mine.has(clue.id))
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
