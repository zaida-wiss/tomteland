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
 * Vad nästa köpta samtal säger: en mening ur mysteriets bank som spelaren varken får i sina egna samtal eller har
 * köpt (#1266). Helst en som sållar bort något nytt. Var och en börjar på sitt eget ställe i banken.
 */
export function clueForSale(game: Game, player: string): Ref | undefined {
  const { bank, order, calls, clues: all } = game.mystery ?? {}
  if (!bank || !order?.[player]) return
  const reached = (id: string) => Object.values(game.bought ?? {}).filter(refs => refs.includes(id)).length
  const heard = heardSentences(game, player)
  const known = new Set([...heard.map(clue => clue.id), ...order[player].slice(game.missed?.[player] ?? 0).flatMap(index => calls![index]!), ...game.bought?.[player] ?? []])
  const out = new Set(heard.flatMap(clue => clue.out.map(value => clue.field + value)))
  const start = Math.floor(Math.max(0, game.players.indexOf(player)) * bank.length / game.players.length)
  const free = [...bank.slice(start), ...bank.slice(0, start)].filter(id => !known.has(id) && reached(id) < limit(game.players.length))
  return free.find(id => all![id]!.out.some(value => !out.has(all![id]!.field + value))) ?? free[0]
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
    return { id: String(ref), text: clueText(own), clip: clueClip(own), out }
  })
}
