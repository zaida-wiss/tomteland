import { presentation } from './presentation.js'
import { sampleCatalogue } from './story-blocks.js'
import { createMystery, type Mystery, type Tone } from './mystery.js'
import { syncCharade, award, startCharade, charadeView, type Charade, type RoundContext } from './charades.js'
import type { GameView, Phase } from '@tomteland/shared'

export type { Phase }

export type Game = {
  mystery?: Mystery
  phase: Phase
  players: string[]
  left: string[]
  done: string[]
  paused: boolean
  starters: string[]
  minigame?: Charade
  coins?: Record<string, number>
}

export type Command =
  | { type: 'start', players: string[], tone?: Tone }
  | { type: 'timeout' }
  | { type: 'award', phase: Phase, player: string, winner: number }
  | { type: 'done' | 'next' | 'pause' | 'resume' | 'leave', player: string }

export function newGame(): Game {
  return { phase: 'lobby', players: [], left: [], done: [], paused: false, starters: [] }
}

export function play(game: Game, command: Command, context?: RoundContext): Game | undefined {
  const updated = apply(game, command, context)
  return updated && context ? syncCharade(updated, context) : updated
}

function apply(game: Game, command: Command, context?: RoundContext): Game | undefined {
  if (command.type === 'start') {
    const count = new Set(command.players).size
    if (game.phase !== 'lobby' || count < 2 || count > 4) return
    const players = [...new Set(command.players)]
    const result = createMystery(sampleCatalogue, {
      tone: command.tone ?? 'traditional', profiles: players.map(player => ({ player }))
    })
    if (!result.ok) return
    const { mystery } = result
    return { ...newGame(), phase: 'intro', players, mystery }
  }
  if (command.type === 'timeout') {
    const round = game.minigame
    if (!context || !round || round.finished || game.paused || round.deadline > context.now) return
    return { ...game, minigame: { ...round, finished: true } }
  }
  const { player } = command
  if (game.phase === 'lobby' || !game.players.includes(player) || game.left.includes(player)) return
  const active = game.players.filter(p => !game.left.includes(p))
  if (command.type === 'leave') {
    const without = (list: string[]) => list.filter(p => p !== player)
    const coins = { ...game.coins }
    delete coins[player]
    return settle({ ...game, coins, left: [...game.left, player], done: without(game.done), starters: without(game.starters) })
  }
  if (command.type === 'pause') {
    if (game.paused) return
    return { ...game, paused: true, starters: [] }
  }
  if (command.type === 'resume') {
    if (!game.paused || game.starters.includes(player)) return
    return settle({ ...game, starters: [...game.starters, player] })
  }
  if (command.type === 'award') {
    if (!context || game.paused || command.phase !== game.phase) return
    return award(game, player, command.winner, context)
  }
  if (game.paused || (game.minigame && !game.minigame.finished)) return
  if (command.type === 'done') {
    if (game.done.includes(player)) return
    return { ...game, done: [...game.done, player] }
  }
  if (command.type === 'next') {
    if (game.phase === 'final' || !active.every(p => game.done.includes(p))) return
    const next = { ...game, phase: PHASES[PHASES.indexOf(game.phase) + 1], done: [] }
    return { ...next, minigame: context && startCharade(next, context) }
  }
}

// Strict majority of every remaining player, disconnected ones included.
function settle(game: Game): Game {
  const remaining = game.players.length - game.left.length
  if (!game.paused || game.starters.length * 2 <= remaining) return game
  return { ...game, paused: false, starters: [] }
}

const PHASES: Phase[] = ['lobby', 'intro', 'round-1', 'round-2', 'round-3', 'round-4', 'round-5', 'final']

/** Public view without player identities; `me` only for that player. */
export function view(game: Game, player?: string, now = Date.now()): GameView {
  const remaining = game.players.length - game.left.length
  const own = player !== undefined && game.players.includes(player)
  return {
    tone: game.mystery?.tone,
    ...player === undefined && { story: presentation(game) },
    phase: game.phase, paused: game.paused, players: remaining,
    done: game.done.length, starters: game.starters.length, needed: Math.floor(remaining / 2) + 1,
    ...game.minigame && { minigame: charadeView(game, game.minigame, player, now) },
    ...own && { me: { done: game.done.includes(player), started: game.starters.includes(player), left: game.left.includes(player) } }
  }
}
