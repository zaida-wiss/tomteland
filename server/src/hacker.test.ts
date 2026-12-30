import { describe, expect, it } from 'vitest'
import { SOLD_ITEMS } from './auction.js'
import { newGame, play, view, type Command, type Game, type RoundContext } from './engine.js'
import type { Minigame } from './playOrder.js'

// #362: Hacker. Man väljer en spelare i förberedelsen, står över minispelet och får dubbelt så mycket som hen tjänar.
// Testgräns: play() och view().
const players = ['a', 'b', 'c', 'd']
const at = (now = 1000, online = players): RoundContext => ({ now, online, wired: true })
const run = (game: Game, command: Command, context = at()) => {
  const next = play(game, command, context)
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
const hacker = (id = 'h') => ({ id, kind: 'hacker' as const, price: 10 })

/** Förberedelsen på plats 2, där `id` ligger. a och c har Hacker. */
function preparing(id: Minigame, who = players) {
  const context = at(1000, who)
  let game = run(newGame(), { type: 'start', players: who }, context)
  game = { ...game, order: [id, ...game.order!.filter(other => other !== id)] }
  game = run(game, { type: 'host', action: 'introdone' }, context)
  for (const player of who) game = run(game, { type: 'ready', phase: game.phase, player }, context)
  for (let i = 0; i < 3; i++) game = run(game, { type: 'host', action: 'skip' }, context)
  return { ...game, coins: {}, advantages: { a: [hacker()], c: [hacker('h2')] } }
}
const use = (game: Game, player = 'a', target = 2) => play(game, { type: 'use', player, advantage: player === 'c' ? 'h2' : 'h', target }, at())
const hacked = (id: Minigame) => use(preparing(id))!
const ready = (game: Game, who = players, context = at()) => who.reduce((g, player) => run(g, { type: 'ready', phase: g.phase, player }, context), game)
const skip = (game: Game) => run(game, { type: 'host', action: 'skip' })

const PLAYING: [Minigame, (game: Game) => string[]][] = [
  ['julcharader', game => game.series!.players],
  ['gissa-tiden', game => game.timing!.participants],
  ['sorteringskampen', game => game.sorting!.waiting],
  ['ballongtavling', game => game.sorting!.waiting],
  ['reaktionsfoto', game => game.reaction!.players],
  ['saker-pa-det-muntligt', game => game.bet!.queue],
  ['bokstavsgroten', game => Object.keys(game.letters!.players)],
  ['rita-gissa', game => game.drawingMatch!.teams.flat()]
]

describe.each(PLAYING)('Hacker i %s', (id, participants) => {
  it('hackern deltar inte, och mobilen visar bara vem som hackas', () => {
    const game = ready(hacked(id))
    expect(participants(game)).not.toContain('a')
    expect([...new Set(participants(game))].sort()).toEqual(['b', 'c', 'd'])
    const own = view(game, 'a', 1000)
    expect(own.hack).toEqual({ seat: 2 })
    for (const key of ['minigame', 'timing', 'sorting', 'reaction', 'bet', 'letters', 'drawing']) expect(own).not.toHaveProperty(key)
    for (const other of [undefined, 'b', 'c']) expect(view(game, other, 1000)).not.toHaveProperty('hack')
  })

  it('betalar hackern dubbelt så mycket som den valda tjänade, som behåller sitt', () => {
    let game = ready(hacked(id))
    game = { ...game, coins: { b: 30 }, earned: { b: 30 } }
    game = skip(game)
    expect(game.summary).toBe('outcome')
    const earned = game.earned!.b!
    expect(earned).toBeGreaterThanOrEqual(30)
    expect(game.coins!.b).toBe(earned)
    expect(game.coins!.a).toBe(2 * earned)
    expect(game.earned!.a).toBe(2 * earned)
    // Utfallet står i sammanställningen (#495).
    const listed = skip(game)
    expect(view(listed, undefined, 1000).result).toMatchObject({ advantages: [{ seat: 1, kind: 'hacker' }] })
    expect(view(listed, 'a', 1000)).not.toHaveProperty('hack')
    expect(listed.coins!.a).toBe(2 * earned)
  })
})

describe('Hacker', () => {
  it('får dubbla tidspoängen när den valda klarar Sorteringskampen', () => {
    let game = ready(hacked('sorteringskampen'))
    const stop = at(game.sorting!.start + 20000)
    for (const player of ['b', 'c', 'd']) game = run(game, { type: 'stop', player }, stop)
    expect(game.summary).toBe('outcome')
    expect(game.earned!.b).toBeGreaterThan(0)
    expect(game.coins!.a).toBe(2 * game.earned!.b!)
  })

  it('får inget när den valda inte tjänar något', () => {
    const game = skip(ready(hacked('gissa-tiden')))
    expect(game.coins?.a ?? 0).toBe(0)
  })

  it('säljs i spelet', () => {
    expect(SOLD_ITEMS).toContain('hacker')
  })

  it('går inte att använda om färre än två då skulle delta', () => {
    const two = preparing('gissa-tiden', ['a', 'b'])
    expect(play(two, { type: 'use', player: 'a', advantage: 'h', target: 2 }, at(1000, ['a', 'b']))).toBeUndefined()
    const three = preparing('gissa-tiden', ['a', 'b', 'c'])
    const context = at(1000, ['a', 'b', 'c'])
    const one = run(three, { type: 'use', player: 'a', advantage: 'h', target: 2 }, context)
    expect(play(one, { type: 'use', player: 'c', advantage: 'h2', target: 2 }, context)).toBeUndefined()
    expect(view(one, 'c', 1000).preparation!.noHack).toBe('few')
  })

  it('går bara att använda en gång före samma minispel', () => {
    const game = { ...preparing('gissa-tiden'), advantages: { a: [hacker(), hacker('h3')] } }
    const once = use(game)!
    expect(play(once, { type: 'use', player: 'a', advantage: 'h3', target: 3 }, at())).toBeUndefined()
    expect(view(once, 'a', 1000).preparation!.noHack).toBe('done')
  })

  it('den som hackar kan inte pekas ut, och den utpekade kan inte hacka', () => {
    const game = { ...preparing('julcharader'), advantages: { a: [hacker()], b: [{ id: 'p', kind: 'point' as const, price: 10 }] } }
    const pointing = run(use(game)!, { type: 'use', player: 'b', advantage: 'p' })
    expect(view(pointing, 'b', 1000).pointing!.choices).toEqual([2, 3, 4])
    expect(play(pointing, { type: 'point', player: 'b', seat: 1 }, at())).toBeUndefined()
    const pointed = run(run(game, { type: 'use', player: 'b', advantage: 'p' }), { type: 'point', player: 'b', seat: 1 })
    expect(use(pointed)).toBeUndefined()
    expect(view(pointed, 'a', 1000).preparation!.noHack).toBe('pointed')
  })

  it('hackern kan varken satsa eller rösta i Säker på det', () => {
    let game = ready(hacked('saker-pa-det-muntligt'))
    game = { ...game, coins: { a: 100 } }
    expect(play(game, { type: 'wager', player: 'a', pick: 'yes', amount: 5 }, at())).toBeUndefined()
  })

  it('får tillbaka fördelen när minispelet hoppas över före start', () => {
    const one = run(hacked('gissa-tiden'), { type: 'ready', phase: 'round-2', player: 'b' })
    const game = run(one, { type: 'host', action: 'skip', step: 'preparation' })
    expect(game.advantages!.a).toEqual([hacker()])
    expect(game.used ?? []).toEqual([])
    expect(view(game, 'a', 1000)).not.toHaveProperty('hack')
  })

  it('får tillbaka fördelen och spelar med när för få andra är anslutna vid start', () => {
    const online = ['a', 'b']
    let game = run(hacked('gissa-tiden'), { type: 'ready', phase: 'round-2', player: 'a' }, at(1000, online))
    game = run(game, { type: 'ready', phase: 'round-2', player: 'b' }, at(1000, online))
    game = run(game, { type: 'host', action: 'skip', step: 'preparation' }, at(1000, online))
    expect(game.timing!.participants).toEqual(['a', 'b'])
    expect(game.advantages!.a).toEqual([hacker()])
  })

  it('gäller bara platsens minispel', () => {
    let game = skip(ready(hacked('gissa-tiden')))
    game = skip(skip(game))
    expect(game.wait).toBeDefined()
    expect(game.hacks).toBeUndefined()
  })
})
