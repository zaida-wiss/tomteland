// Vem som får vilken ledtråd, och vad en spelare redan har hört (#904).
import type { GameView } from '@tomteland/shared'
import { CALLS, PSST, clueClip, clueText, type Clue } from './clues.js'
import type { Game } from './engine.js'

/** Ett fritt samtal efter sin plats i mysteriets lista, eller en köpt mening efter sitt ID. */
export type Ref = number | string

// Meningarna bakom en referens. Det Tjuvkika gav kan vara flera, sammanfogade med plus.
const ids = (game: Game, ref: Ref): string[] => typeof ref === 'string' ? ref.split('+') : game.mystery!.calls[ref] ?? []

/**
 * Meningarna i ett samtal. Det spelaren redan har köpt eller tjuvkikat sägs inte igen (#1364). Blir ett eget samtal
 * tomt av det säger det reservmeningen i stället.
 */
export function clues(game: Game, ref: Ref, player: string): Clue[] {
  const all = game.mystery!.clues
  if (typeof ref === 'string') return ids(game, ref).flatMap(id => all[id] ?? [])
  const bought = new Set((game.bought?.[player] ?? []).filter(other => other !== ref).flatMap(other => ids(game, other)))
  const left = ids(game, ref).filter(id => !bought.has(id))
  const spare = game.spare?.[player]?.[ref]
  return (left.length || !spare ? left : [spare]).map(id => all[id]!)
}

export function spoken(game: Game, ref: Ref, player: string) {
  const own = clues(game, ref, player)
  return { message: `${PSST} ${clueText(own)}`, clip: clueClip(own) }
}

// Spelarens fria samtal nummer k (0–8), i hens egen ordning.
export const freeRef = (game: Game, player: string, k: number): Ref | undefined => game.mystery?.order?.[player]?.[k]

// Identisk köpt information når högst 2, 4 eller 6 spelare (MYSTERY_SPEC, spridningsgränsen).
const limit = (players: number) => players <= 10 ? 2 : players <= 20 ? 4 : 6

// Allt spelaren har hört eller är lovad utanför sina egna kommande samtal.
const known = (game: Game, player: string) => new Set([
  ...heardSentences(game, player).map(clue => clue.id),
  ...(game.bought?.[player] ?? []).flatMap(ref => ids(game, ref)),
  ...Object.values(game.spare?.[player] ?? {})
])

/**
 * Bankens meningar som är nya för spelaren och inte kommer i hens egna samtal, från spelarens eget ställe i banken.
 * `news` är den första som också sållar bort något nytt.
 */
function unheard(game: Game, player: string, allowed: (id: string) => boolean = () => true) {
  const { bank, order, calls, clues: all } = game.mystery ?? {}
  if (!bank || !order?.[player]) return { free: [] as string[] }
  const taken = known(game, player)
  // Den som kom in mitt i spelet får aldrig de samtal hen missade, så de går att köpa (#1317).
  for (const index of order[player].slice(game.missed?.[player] ?? 0)) for (const id of calls![index]!) taken.add(id)
  const out = new Set(heardSentences(game, player).flatMap(clue => clue.out.map(value => clue.field + value)))
  const start = Math.floor(Math.max(0, game.players.indexOf(player)) * bank.length / game.players.length)
  const free = [...bank.slice(start), ...bank.slice(0, start)].filter(id => !taken.has(id) && allowed(id))
  return { free, news: free.find(id => all![id]!.out.some(value => !out.has(all![id]!.field + value))) }
}

// Identisk köpt information, räknat bland de andra (spridningsgränsen).
const holders = (game: Game, player: string, id: string) => Object.entries(game.bought ?? {})
  .filter(([other, refs]) => other !== player && refs.some(ref => ids(game, ref).includes(id))).length

/**
 * Vad nästa köpta samtal säger: en ny mening ur mysteriets bank som sållar bort något nytt (#1266). Finns ingen
 * säljs inget samtal (#1364).
 */
export function clueForSale(game: Game, player: string): Ref | undefined {
  return unheard(game, player, id => holders(game, player, id) < limit(game.players.length)).news
}

/**
 * Har Tjuvkika gett allt i ett eget kommande samtal får det en annan ny, sann mening (#1364). Den väljs en gång och
 * sparas, så att samtalet säger samma sak när det spelas upp igen.
 */
export function withSpares(game: Game, player: string): Game {
  const answered = (game.tips ?? []).filter(tip => tip.player === player && tip.answered).map(tip => tip.text)
  return (game.mystery?.order?.[player] ?? []).reduce((next, ref, k) => {
    if (k < (next.missed?.[player] ?? 0) || answered.includes(k) || clues(next, ref, player).length) return next
    const { free, news } = unheard(next, player)
    const spare = news ?? free[0]
    return spare === undefined ? next : { ...next, spare: { ...next.spare, [player]: { ...next.spare?.[player], [ref]: spare } } }
  }, game)
}

/**
 * Tjuvkika (#497): det nya ur den valdas nyaste ledtråd som har något nytt, aldrig ur den sista (MYSTERY_SPEC,
 * lösbarheten).
 */
export function clueToPeek(game: Game, player: string, target: string): Ref | undefined {
  const heard = heardRefs(game, target)
  const log = (game.clueLog?.[target] ?? []).filter(ref => heard.includes(ref))
  const oldestFirst = [...heard.filter(ref => !log.includes(ref)), ...log]
  const mine = known(game, player)
  const last = game.mystery?.order?.[target]?.[CALLS - 1]
  for (const ref of oldestFirst.reverse()) {
    if (ref === last) continue
    const fresh = clues(game, ref, target).map(clue => clue.id)
      .filter(id => !mine.has(id) && holders(game, player, id) < limit(game.players.length)).join('+')
    // Ett helt nytt samtal behåller sitt nummer, om det inte är samma som ett av de egna.
    if (fresh) return fresh === ids(game, ref).join('+') && !game.mystery!.order?.[player]?.includes(ref as number) ? ref : fresh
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
    return { id: String(ref), text: clueText(own), clip: clueClip(own), out }
  })
}
