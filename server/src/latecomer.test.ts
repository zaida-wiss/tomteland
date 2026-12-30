// #1317, ägaren 2026-12-30: man ska kunna komma in som ny tomtenisse mitt i spelet. Den nya är med från nästa steg,
// får inte ledtrådarna som delades ut före, och börjar skaffa nya från där spelet är.
import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { clueForSale, heardSentences } from './clueDeal.js'
import { dealTips } from './tips.js'
import type { Phase } from '@tomteland/shared'

const context = { now: 1000, online: ['a', 'b', 'c'] }
function run(game: Game | undefined, ...commands: Command[]) {
  for (const command of commands) {
    expect(game, JSON.stringify(command)).toBeDefined()
    game = play(game!, command, context)
  }
  return game!
}
const started = () => run(newGame(), { type: 'start', players: ['a', 'b'] })
// Två stugor har varit, och alla samtal är besvarade.
function later(): Game {
  let game: Game = { ...started(), phase: 'round-3' as Phase, coins: { a: 100, b: 100 } }
  for (const phase of ['round-2', 'round-3'] as Phase[]) game = dealTips({ ...game, phase }, 180000)
  return { ...game, tips: game.tips!.map(tip => ({ ...tip, answered: true as const })) }
}

describe('en ny nisse mitt i spelet', () => {
  it('är med direkt när inget minispel pågår', () => {
    const game = run(started(), { type: 'join', player: 'c' })
    expect(game.players).toEqual(['a', 'b', 'c'])
    expect(game.queued).toBeUndefined()
    expect(view(game, 'c').me).toBeDefined()
  })

  it('väntar tills minispelet är slut, och stör det inte', () => {
    const playing: Game = { ...started(), phase: 'round-2', wyr: undefined,
      minigame: { finished: false } as Game['minigame'] }
    const waiting = play(playing, { type: 'join', player: 'c' })!
    expect(waiting.players).toEqual(['a', 'b'])
    expect(waiting.queued).toEqual(['c'])
    const free = run({ ...waiting, minigame: undefined }, { type: 'pause', player: 'a' })
    expect(free.players).toEqual(['a', 'b', 'c'])
    expect(free.queued).toBeUndefined()
  })

  it('väntar också under Would you rather', () => {
    let game = started()
    game = play(game, { type: 'host', action: 'introdone' }, context)!
    expect(game.wyr).toBeDefined()
    expect(run(game, { type: 'join', player: 'c' }).players).toEqual(['a', 'b'])
  })

  it('går inte att komma in när spelet är avgjort, och aldrig två gånger', () => {
    expect(play({ ...started(), winner: 'a' }, { type: 'join', player: 'c' }, context)).toBeUndefined()
    expect(play({ ...started(), solved: ['a'] }, { type: 'join', player: 'c' }, context)).toBeUndefined()
    expect(play(started(), { type: 'join', player: 'a' }, context)).toBeUndefined()
    expect(play(newGame(), { type: 'join', player: 'c' }, context)).toBeUndefined()
  })

  it('får inga ledtrådar som delades ut före, men nya från nästa stuga', () => {
    const before = later()
    let game = run(before, { type: 'join', player: 'c' })
    expect(game.mystery!.solution).toEqual(before.mystery!.solution)
    expect(heardSentences(game, 'c')).toEqual([])
    expect(view(game, 'c').clues).toBeUndefined()
    expect((game.tips ?? []).filter(tip => tip.player === 'c')).toEqual([])
    game = dealTips({ ...game, phase: 'round-4' }, 180000)
    // Samma plats i följden som de andras, inte den första ledtråden.
    expect(game.tips!.find(tip => tip.player === 'c')!.text).toBe(2)
  })

  it('kan köpa ledtrådar, också dem hen missade', () => {
    const game = run(later(), { type: 'join', player: 'c' })
    expect(clueForSale(game, 'c')).toBeDefined()
    expect(game.mystery!.order.c).toHaveLength(9)
    expect(game.mystery!.relations.map(r => r.player)).toContain('c')
  })

  it('står sist i spelet och kan gissa', () => {
    const game = run(later(), { type: 'join', player: 'c' })
    expect(game.players.indexOf('c')).toBe(2)
    expect(game.left).toEqual([])
  })
})
