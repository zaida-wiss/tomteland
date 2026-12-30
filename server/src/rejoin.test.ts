// #1306, beslut 2026-12-30: den som har lämnat kommer tillbaka som samma spelare, och då bevaras allt.
import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'

function run(game: Game | undefined, ...commands: Command[]) {
  for (const command of commands) {
    expect(game, JSON.stringify(command)).toBeDefined()
    game = play(game!, command)
  }
  return game!
}

const started = (): Game => ({
  ...run(newGame(), { type: 'start', players: ['a', 'b', 'c'] }),
  coins: { a: 40, b: 70, c: 100 },
  advantages: { b: [{ id: 'round-2-point', kind: 'point', price: 30 }] },
  missions: { b: [{ id: 'm1' }] }
})

describe('komma tillbaka efter att ha lämnat', () => {
  it('saldot, fördelarna och uppdragen finns kvar', () => {
    const game = run(started(), { type: 'leave', player: 'b' }, { type: 'rejoin', player: 'b' })
    expect(game.left).toEqual([])
    expect(game.coins).toEqual({ a: 40, b: 70, c: 100 })
    expect(game.advantages?.b).toEqual(started().advantages!.b)
    expect(game.missions?.b).toEqual([{ id: 'm1' }])
    expect(view(game, 'b').me?.left).toBe(false)
    expect(game.away).toEqual({})
  })

  it('saldot som kommer tillbaka räknas inte som intjänat', () => {
    expect(run(started(), { type: 'leave', player: 'b' }, { type: 'rejoin', player: 'b' }).earned).toBeUndefined()
  })

  it('spelet går vidare under tiden, och den som kommer tillbaka är med igen', () => {
    let game = run(started(), { type: 'leave', player: 'b' },
      { type: 'done', player: 'a' }, { type: 'done', player: 'c' }, { type: 'next', player: 'a' })
    expect(game.phase).toBe('round-2')
    game = run(game, { type: 'rejoin', player: 'b' }, { type: 'done', player: 'a' }, { type: 'done', player: 'c' })
    expect(play(game, { type: 'next', player: 'a' })).toBeUndefined()
    expect(run(game, { type: 'done', player: 'b' }, { type: 'next', player: 'b' }).phase).toBe('round-3')
  })

  it('även den som TV:n har tagit bort kan komma tillbaka', () => {
    const game = run(started(), { type: 'host', action: 'remove', seat: 2 }, { type: 'rejoin', player: 'b' })
    expect(game.left).toEqual([])
    expect(game.coins?.b).toBe(70)
  })

  it('går också under paus', () => {
    const game = run(started(), { type: 'pause', player: 'a' }, { type: 'leave', player: 'b' }, { type: 'rejoin', player: 'b' })
    expect(game.paused).toBe(true)
    expect(game.left).toEqual([])
  })

  it('bara den som har lämnat kan komma tillbaka', () => {
    expect(play(started(), { type: 'rejoin', player: 'a' })).toBeUndefined()
    expect(play(started(), { type: 'rejoin', player: 'x' })).toBeUndefined()
  })

  it('ett startat uppdrag går förlorat om platsen har lämnats under tiden', () => {
    const before = { ...started(), missions: { b: [{ id: 'm1', task: 0 }, { id: 'm2' }] } }
    const game = run(before, { type: 'leave', player: 'b' },
      { type: 'done', player: 'a' }, { type: 'done', player: 'c' }, { type: 'next', player: 'a' }, { type: 'rejoin', player: 'b' })
    expect(game.missions?.b).toEqual([{ id: 'm2' }])
  })

  it('i Bara minispel får man samma saldo som de andra om ett nytt minispel har valts under tiden', () => {
    const context = { now: 1000, online: ['a', 'c'] }
    let game = run(newGame(), { type: 'start', players: ['a', 'b', 'c'], mode: 'mini' })
    game = { ...game, coins: { a: 40, b: 70, c: 100 } }
    game = run(game, { type: 'leave', player: 'b' })
    game = play(game, { type: 'host', action: 'pick', minigame: 'would-you-rather' }, context)!
    expect(run(game, { type: 'rejoin', player: 'b' }).coins?.b).toBe(game.coins?.a)
  })
})
