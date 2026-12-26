import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'

// Peka ut (#493, PEKA_UT_SPEC): man trycker på Använd i förberedelsen och väljer sedan vem som gör uppgiften.
const context = (online = ['a', 'b', 'c']) => ({ now: 1000, online })
const own = [{ id: 'f', kind: 'point' as const, price: 10 }]
const preparing = (players = ['a', 'b', 'c']): Game => ({
  ...play(newGame(), { type: 'start', players })!, phase: 'round-2', ready: [], advantages: { a: own, b: own }
})

function run(game: Game, online: string[], ...commands: Command[]) {
  for (const command of commands) {
    const next = play(game, command, context(online))
    expect(next, JSON.stringify(command)).toBeDefined()
    game = next!
  }
  return game
}
const use = (player = 'a'): Command => ({ type: 'use', player, advantage: 'f' })
const ready = (...players: string[]): Command[] => players.map(player => ({ type: 'ready', phase: 'round-2', player }))
const all = ['a', 'b', 'c']

describe('Peka ut före minispelet', () => {
  it('den valda spelaren gör charaden, och fördelen är borta', () => {
    for (const seat of [1, 2, 3]) {
      const game = run(preparing(), all, use(), { type: 'point', player: 'a', seat }, ...ready(...all))
      expect(game.minigame?.actor).toBe(all[seat - 1])
      expect(game.advantages?.a).toEqual([])
    }
  })

  it('minispelet startar inte medan valet pågår, men när valet är gjort', () => {
    let game = run(preparing(), all, use(), ...ready(...all))
    expect(game.minigame).toBeUndefined()
    game = run(game, all, { type: 'point', player: 'a', seat: 2 })
    expect(game.minigame?.actor).toBe('b')
  })

  it('bara den som använde fördelen väljer, en gång, bland dem som är kvar', () => {
    const game = run(preparing(), all, use())
    expect(play(game, { type: 'point', player: 'b', seat: 3 }, context())).toBeUndefined()
    expect(play(game, { type: 'point', player: 'a', seat: 4 }, context())).toBeUndefined()
    const chosen = run(game, all, { type: 'point', player: 'a', seat: 2 })
    expect(play(chosen, { type: 'point', player: 'a', seat: 3 }, context())).toBeUndefined()
    expect(play(chosen, use(), context())).toBeUndefined()
  })

  it('bara den första gäller före ett minispel, och den andra har sin kvar', () => {
    const game = run(preparing(), all, use())
    expect(play(game, use('b'), context())).toBeUndefined()
    expect(view(game, 'b').preparation?.noPoint).toBe('taken')
    expect(view(game, 'b').advantages).toEqual(own)
  })

  it('går inte att använda före ett minispel utan charad', () => {
    const game: Game = { ...preparing(), wired: true, order: ['gissa-tiden'] }
    expect(play(game, use(), context())).toBeUndefined()
    expect(view(game, 'a', 0, undefined, all).preparation?.noPoint).toBe('game')
  })

  it.each(['tappar anslutningen', 'lämnar'])('den som väljer %s: fördelen är förbrukad och minispelet startar i vanlig ordning', how => {
    let game = run(preparing(), all, use())
    game = how === 'lämnar'
      ? run(game, ['b', 'c'], { type: 'leave', player: 'a' })
      : run(game, ['b', 'c'], { type: 'sync' })
    expect(game.advantages?.a ?? []).toEqual([])
    expect(view(game).pointing).toEqual({ by: 1, cancelled: true })
    // I vanlig ordning: när de andra är redo, och för den som är borta räcker det att de röstar att starta ändå.
    game = run(game, ['b', 'c'], ...ready('b', 'c'))
    if (how !== 'lämnar') game = run(game, ['b', 'c'], { type: 'override', phase: 'round-2', player: 'b' }, { type: 'override', phase: 'round-2', player: 'c' })
    expect(game.minigame?.finished).toBe(false)
  })

  it('TV:ns hoppa över förberedelsen avbryter valet', () => {
    const game = run(preparing(), all, ...ready('b', 'c'), use(), { type: 'host', action: 'skip', step: 'preparation' })
    expect(game.minigame?.finished).toBe(false)
    expect(view(game).pointing).toEqual({ by: 1, cancelled: true })
  })

  it('TV:n visar vem som pekar och sedan vem, och den utpekade får veta det', () => {
    let game = run(preparing(), all, use())
    expect(view(game).pointing).toEqual({ by: 1 })
    expect(view(game, 'a').pointing).toEqual({ by: 1, choices: [1, 2, 3] })
    expect(view(game, 'b').pointing).toEqual({ by: 1 })
    game = run(game, all, { type: 'point', player: 'a', seat: 2 })
    expect(view(game).pointing).toEqual({ by: 1, target: 2 })
    expect(view(game, 'b').pointing).toEqual({ by: 1, target: 2, you: true })
    expect(view(game, 'c').pointing).toEqual({ by: 1, target: 2 })
    game = run(game, all, ...ready(...all))
    expect(view(game, 'b').pointing).toEqual({ by: 1, target: 2, you: true })
  })

  it('i lagspelet ersätter den utpekade den som annars skulle lottas', () => {
    const four = ['a', 'b', 'c', 'd']
    for (const seat of [1, 2, 3, 4]) {
      let game = run(preparing(four), four, use(), { type: 'point', player: 'a', seat }, ...ready(...four))
      const player = four[seat - 1]!
      const team = game.teams!.members.findIndex(members => members.includes(player))
      // Lagets första omgång: den utpekade visar. Lag 0 börjar, lag 1 efter en överhoppad omgång.
      if (team === 1) game = play(game, { type: 'timeout' }, { now: 1000000, online: four })!
      expect(game.minigame?.actor, `plats ${seat}`).toBe(player)
    }
  })
})
