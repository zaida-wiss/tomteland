import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'
import type { RoundContext } from './charades.js'

function run(game: Game | undefined, ...commands: Command[]) {
  for (const command of commands) {
    expect(game, JSON.stringify(command)).toBeDefined()
    game = play(game!, command)
  }
  return game
}

const ctx = (auction: RoundContext['auction'] = ['peek', 'pass'], online = ['a', 'b', 'c']): RoundContext => ({ now: 0, online, auction })

// Minispel 3 är slutspelat och fönstret efter det har gått ut, så auktionen öppnas när TV:n hoppar över.
function afterWindow(coins: Record<string, number> = { a: 100, b: 100, c: 100 }): Game {
  const start = run(newGame(), { type: 'start', players: ['a', 'b', 'c'] })!
  return { ...start, phase: 'round-3', coins, wait: { after: true, deadline: 1000 } }
}

function openAuction(game = afterWindow(), context = ctx()) {
  return play(game, { type: 'host', action: 'skip' }, context)!
}

describe('auktion efter ett minispel', () => {
  it('två spelare bjuder på samma sak, den som bjöd högst får den och betalar', () => {
    const context = ctx()
    let game = openAuction(afterWindow(), context)
    game = play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 30 }, context)!
    game = play(game, { type: 'bid', player: 'b', kind: 'peek', amount: 50 }, context)!
    game = play(game, { type: 'pass', player: 'c' }, context)!
    expect(game.coins).toEqual({ a: 100, b: 50, c: 100 })
    expect(game.advantages).toEqual({ b: [{ id: 'round-3-peek', kind: 'peek', price: 50 }] })
  })

  it('vid lika bud vinner det som lades först', () => {
    const context = ctx()
    let game = openAuction(afterWindow(), context)
    game = play(game, { type: 'bid', player: 'b', kind: 'pass', amount: 40 }, context)!
    game = play(game, { type: 'bid', player: 'a', kind: 'pass', amount: 40 }, context)!
    game = play(game, { type: 'pass', player: 'c' }, context)!
    expect(game.advantages).toEqual({ b: [{ id: 'round-3-pass', kind: 'pass', price: 40 }] })
    expect(game.coins).toEqual({ a: 100, b: 60, c: 100 })
  })

  it('ett exemplar per sak: den som vinner ett bud får inte också en annan sak', () => {
    const context = ctx()
    let game = openAuction(afterWindow(), context)
    game = play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 10 }, context)!
    game = play(game, { type: 'bid', player: 'b', kind: 'pass', amount: 10 }, context)!
    game = play(game, { type: 'pass', player: 'c' }, context)!
    expect(game.advantages).toEqual({ a: [{ id: 'round-3-peek', kind: 'peek', price: 10 }], b: [{ id: 'round-3-pass', kind: 'pass', price: 10 }] })
  })

  it('man kan inte bjuda mer än man har', () => {
    const context = ctx()
    const game = openAuction(afterWindow({ a: 20, b: 100, c: 100 }), context)
    expect(play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 21 }, context)).toBeUndefined()
    expect(play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 0 }, context)).toBeUndefined()
    expect(play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 20 }, context)).toBeDefined()
  })

  it('dubbeltryck ger bara ett bud, och den som har avstått kan inte bjuda sedan', () => {
    const context = ctx()
    let game = openAuction(afterWindow(), context)
    game = play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 30 }, context)!
    expect(play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 60 }, context)).toBeUndefined()
    game = play(game, { type: 'pass', player: 'b' }, context)!
    expect(play(game, { type: 'bid', player: 'b', kind: 'peek', amount: 5 }, context)).toBeUndefined()
    expect(play(game, { type: 'pass', player: 'b' }, context)).toBeUndefined()
  })

  it('inget bud syns för någon annan förrän alla anslutna har bjudit eller avstått', () => {
    const context = ctx()
    let game = openAuction(afterWindow(), context)
    game = play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 30 }, context)!
    expect(JSON.stringify(view(game, 'b', 0, undefined, ['a', 'b', 'c']))).not.toContain('"amount"')
    expect(JSON.stringify(view(game, undefined, 0, undefined, ['a', 'b', 'c']))).not.toContain('"amount"')
    expect(view(game, 'a', 0, undefined, ['a', 'b', 'c']).auction?.me?.bid).toEqual({ kind: 'peek', amount: 30 })
    game = play(game, { type: 'pass', player: 'b' }, context)!
    expect(JSON.stringify(view(game, 'c', 0, undefined, ['a', 'b', 'c']))).not.toContain('"amount"')
    expect(view(game, 'a', 0, undefined, ['a', 'b', 'c']).auction?.resolved).toBe(false)
    game = play(game, { type: 'pass', player: 'c' }, context)!
    expect(view(game).auction?.results).toEqual([{ seat: 1, kind: 'peek', amount: 30, won: true }])
    // Mobilen får veta att auktionen är klar, utan att få se buden.
    expect(view(game, 'b', 0, undefined, ['a', 'b', 'c']).auction?.resolved).toBe(true)
    expect(JSON.stringify(view(game, 'b', 0, undefined, ['a', 'b', 'c']))).not.toContain('"amount"')
  })

  it('frånkopplade stoppar inte de andra: en frånkopplad väntas inte in', () => {
    const context = ctx(['peek'], ['a', 'b'])
    let game = openAuction(afterWindow(), context)
    game = play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 30 }, context)!
    // c är frånkopplad och väntas inte in
    expect(play(game, { type: 'bid', player: 'b', kind: 'peek', amount: 20 }, context)?.advantages).toEqual({ a: [{ id: 'round-3-peek', kind: 'peek', price: 30 }] })
  })

  it('paus fryser auktionen: inga bud går igenom under paus', () => {
    const context = ctx()
    const game = { ...openAuction(afterWindow(), context), paused: true }
    expect(play(game, { type: 'bid', player: 'a', kind: 'peek', amount: 10 }, context)).toBeUndefined()
    expect(play(game, { type: 'pass', player: 'a' }, context)).toBeUndefined()
  })

  it('går inte vidare till nästa plats förrän auktionen är klar, och TV:ns hoppa över avslutar den', () => {
    const context = ctx()
    let game = openAuction(afterWindow(), context)
    expect(play(game, { type: 'next', player: 'a' }, context)).toBeUndefined()
    game = play(game, { type: 'host', action: 'skip' }, context)!
    expect(game.auction?.resolved).toEqual([])
    expect(game.advantages ?? {}).toEqual({})
    game = run(game, ...['a', 'b', 'c'].map(player => ({ type: 'done', player }) as Command), { type: 'next', player: 'a' })!
    expect(game.phase).toBe('round-4')
    expect(game.auction).toBeUndefined()
  })

  it('hoppas över när ingen sak finns att sälja, och på sista platsen', () => {
    expect(openAuction(afterWindow(), ctx([])).auction).toBeUndefined()
    const last = { ...afterWindow(), phase: 'round-10' as const }
    expect(play(last, { type: 'host', action: 'skip' }, ctx())!.auction).toBeUndefined()
  })
})
