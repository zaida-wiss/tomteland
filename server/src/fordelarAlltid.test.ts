import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game, type RoundContext } from './engine.js'

// Ägaren 2026-12-31 (#1369): fördelar går att använda när som helst. Det som kräver ett visst läge gäller nästa tillfälle.
const players = ['a', 'b', 'c', 'd']
const at = (now = 1000): RoundContext => ({ now, online: players, wired: true })
const run = (game: Game, command: Command) => {
  const next = play(game, command, at())
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
const own = [
  { id: 'k', kind: 'peek' as const, price: 10 }, { id: 'a', kind: 'reveal' as const, price: 10 },
  { id: 'h', kind: 'hacker' as const, price: 10 }, { id: 'p', kind: 'point' as const, price: 10 }
]
const use = (advantage: string, target?: number): Command => ({ type: 'use', player: 'a', advantage, ...target && { target } })

function preparing(order: string[] = ['gissa-tiden', 'julcharader']) {
  let game = run(newGame(), { type: 'start', players })
  game = { ...game, order: [...order, ...game.order!.slice(order.length)] as Game['order'] }
  game = run(game, { type: 'host', action: 'introdone' })
  for (const player of players) game = run(game, { type: 'ready', phase: game.phase, player })
  for (let i = 0; i < 3; i++) game = run(game, { type: 'host', action: 'skip' })
  return { ...game, coins: {}, advantages: { a: own } }
}
const ready = (game: Game) => players.reduce((g, player) => run(g, { type: 'ready', phase: g.phase, player }), game)
/** Mitt i plats 2:s minispel. */
const playing = () => ready(preparing())
/** Plats 3:s förberedelse, efter att alla har lämnat plats 2. */
function nextPreparation(game: Game) {
  game = { ...game, phase: 'round-2', timing: undefined, summary: undefined, wait: undefined, auction: undefined, done: [...players], ready: undefined }
  game = run(game, { type: 'next', player: 'b' })
  for (let i = 0; i < 6 && !game.ready; i++) game = run(game, { type: 'host', action: 'skip' })
  expect(game.ready).toBeDefined()
  return game
}

describe('fördelar när som helst', () => {
  it('Tjuvkika går att använda mitt i ett minispel', () => {
    const game = run(playing(), use('k', 2))
    expect(view(game, 'a', 1000).answer).toMatchObject({ kind: 'peek', seat: 2 })
  })

  it('Avslöja uppdrag går att använda mitt i ett minispel', () => {
    const game = run(playing(), use('a', 2))
    expect(view(game, 'a', 1000).advantages!.map(a => a.id)).toEqual(['k', 'h', 'p'])
    expect(view(game, 'a', 1000).answer).toMatchObject({ kind: 'reveal', seat: 2 })
  })

  it('Tjuvknep under ett minispel gäller nästa: det pågående påverkas inte', () => {
    const during = run(playing(), use('h', 2))
    expect(during.timing!.participants).toContain('a')
    expect(view(during, 'a', 1000)).not.toHaveProperty('hack')
    expect(view(during, 'a', 1000).advantages!.map(a => a.id)).not.toContain('h')
    const next = nextPreparation(during)
    expect(view(next, 'a', 1000).hack).toEqual({ seat: 2 })
  })

  it('bara ett Tjuvknep kan vänta på nästa minispel', () => {
    const game = run({ ...playing(), advantages: { a: [own[2]!, { id: 'h2', kind: 'hacker' as const, price: 10 }] } }, use('h', 2))
    expect(play(game, use('h2', 3), at())).toBeUndefined()
    expect(view(game, 'a', 1000).later?.noHack).toBe('done')
  })

  it('Peka ut före ett minispel utan charad gäller nästa julcharad', () => {
    const before = run(preparing(), use('p'))
    expect(view(before, 'a', 1000).pointing).toBeUndefined()
    const next = nextPreparation(ready(before))
    expect(view(next, 'a', 1000).pointing).toMatchObject({ by: 1, choices: [1, 2, 3, 4] })
  })

  it('går fortfarande inte i pausat läge', () => {
    for (const command of [use('k', 2), use('a', 2), use('h', 2), use('p')]) expect(play({ ...playing(), paused: true }, command, at())).toBeUndefined()
  })

  it('Tjuvknep och Peka ut kräver att det finns ett minispel kvar', () => {
    const final = { ...preparing(), phase: 'final' as const, ready: undefined }
    for (const command of [use('h', 2), use('p')]) expect(play(final, command, at())).toBeUndefined()
  })
})
