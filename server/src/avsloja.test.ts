import { describe, expect, it } from 'vitest'
import { AUCTION_ITEMS, SOLD_ITEMS } from './auction.js'
import { newGame, play, view, type Command, type Game } from './engine.js'

// Avslöja uppdrag (#498, MOBIL_SPEC ”Nisseauktionen”). Testgräns: play() och view().
const context = { now: 1000, online: ['a', 'b', 'c'] }
const own = [{ id: 'f', kind: 'reveal' as const, price: 10 }]
const start = () => play(newGame(), { type: 'start', players: ['a', 'b', 'c'] })!
const preparing = (extra: Partial<Game> = {}): Game => ({ ...start(), phase: 'round-3', ready: [], advantages: { a: own }, ...extra })
// Detektivstugan efter minispelet, där uppdragen utförs.
const cabin = (extra: Partial<Game> = {}): Game => ({ ...start(), phase: 'round-3', wait: { after: true, deadline: 100000 }, advantages: { a: own }, ...extra })
const use: Command = { type: 'use', player: 'a', advantage: 'f', target: 2 }
const started = { b: [{ id: 'm', task: 0 }, { id: 'n' }] }

describe('Avslöja uppdrag', () => {
  it('säljs på auktionen, och därmed alla fem', () => expect([...SOLD_ITEMS]).toEqual(AUCTION_ITEMS))

  it.each([['i förberedelsen', preparing], ['i detektivstugan', cabin]])('%s: ett aktiverat uppdrag misslyckas och bara användaren får veta det', (_, at) => {
    const game = play(at({ missions: started }), use, context)!
    expect(game.missions!.b).toEqual([{ id: 'm', task: 0, failed: true }, { id: 'n' }])
    expect(view(game, 'a', 1000).answer).toEqual({ kind: 'reveal', nr: 1, seat: 2, found: true })
    expect(view(game, 'a', 1000).advantages).toEqual([])
    for (const other of [undefined, 'b', 'c']) expect(view(game, other, 1000).answer).toBeUndefined()
  })

  it('utan aktiverat uppdrag får man veta det, och inget annat händer', () => {
    for (const missions of [undefined, { b: [{ id: 'n' }] }, { b: [{ id: 'm', task: 0, failed: true as const }] }]) {
      const before = preparing({ missions })
      const game = play(before, use, context)!
      expect(game.missions).toEqual(missions)
      expect(game.coins).toEqual(before.coins)
      expect(view(game, 'a', 1000).answer).toMatchObject({ found: false })
      expect(game.advantages!.a).toEqual([])
    }
  })

  // Ägaren 2026-12-31 (#1369): även i väntan före minispelet, och de andra fördelarna även i stugan.
  it('kräver en annan spelare och går inte under paus, men i väntan före minispelet', () => {
    for (const target of [undefined, 1, 4]) expect(play(preparing(), { ...use, target }, context)).toBeUndefined()
    expect(play(cabin({ paused: true }), use, context)).toBeUndefined()
    expect(play(cabin({ wait: { after: false, deadline: 100000 } }), use, context)).toBeDefined()
  })

  it('Peka ut i detektivstugan väntar på nästa julcharad', () => {
    const game = cabin({ advantages: { a: [{ id: 'f', kind: 'point', price: 1 }] } })
    expect(play(game, { type: 'use', player: 'a', advantage: 'f' }, context)?.nextPoint?.by).toBe('a')
  })

  it('sammanställningen visar vem som avslöjade ett uppdrag', () => {
    const game = play(preparing({ missions: started }), use, context)!
    expect(view({ ...game, ready: undefined, summary: 'scores' }).result!.advantages).toEqual([{ seat: 1, kind: 'reveal', gave: true }])
  })

  it('det som används i stugan, efter sammanställningen, kommer med i nästa plats sammanställning', () => {
    let game = play(cabin({ missions: started }), use, context)!
    // Förbi stugan och auktionen till nästa plats.
    game = play(game, { type: 'host', action: 'skip' }, context)!
    for (const player of ['a', 'b', 'c']) game = play(game, { type: 'done', player }, context)!
    game = play(game, { type: 'next', player: 'a' }, context)!
    expect(game.phase).toBe('round-4')
    expect(view({ ...game, ready: undefined, summary: 'scores' }).result!.advantages).toEqual([{ seat: 1, kind: 'reveal', gave: true }])
  })
})
