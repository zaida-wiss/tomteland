import { describe, expect, it } from 'vitest'
import { SOLD_ITEMS } from './auction.js'
import { newGame, play, view, type Command, type Game } from './engine.js'

// Friköp (#494, #557): den utpekade eller den lottade kan slippa. Testgräns: play() och view().
const context = (online = ['a', 'b', 'c'], now = 1000) => ({ now, online })
const all = ['a', 'b', 'c']
const point = { id: 'p', kind: 'point' as const, price: 20 }
const pass = { id: 'f', kind: 'pass' as const, price: 10 }
const preparing = (extra: Partial<Game> = {}, players = all): Game => ({
  ...play(newGame(), { type: 'start', players })!, phase: 'round-2', ready: [], advantages: { a: [point] }, coins: { b: 100, c: 100 }, ...extra
})
function run(game: Game, online: string[], ...commands: Command[]) {
  for (const command of commands) {
    const next = play(game, command, context(online))
    expect(next, JSON.stringify(command)).toBeDefined()
    game = next!
  }
  return game
}
const ready = (...players: string[]): Command[] => players.map(player => ({ type: 'ready', phase: 'round-2', player }))
// a pekar ut b.
const pointed = (extra: Partial<Game> = {}) => run(preparing(extra), all, { type: 'use', player: 'a', advantage: 'p' }, { type: 'point', player: 'a', seat: 2 })
const useUp = (target?: number, player = 'b'): Command => ({ type: 'use', player, advantage: 'f', ...target && { target } })
const payFree = (player = 'b'): Command => ({ type: 'payfree', player })

describe('den utpekade med Friköp (#494)', () => {
  const holding = () => pointed({ advantages: { a: [point], b: [pass] } })

  it('säljs på auktionen', () => expect(SOLD_ITEMS).toContain('pass'))

  it('väljer en annan spelare, fördelen förbrukas och TV:n visar det nya namnet', () => {
    let game = holding()
    expect(view(game, 'b').escape).toEqual({ pass: 'f', price: 40, choices: [1, 3] })
    expect(view(game).escape).toBeUndefined()
    expect(view(game, 'c').escape).toBeUndefined()
    game = run(game, all, useUp(3))
    expect(game.advantages?.b).toEqual([])
    expect(view(game).pointing).toMatchObject({ target: 3 })
    expect(game.used).toContainEqual({ player: 'b', kind: 'pass' })
    expect(play(game, useUp(1), context())).toBeUndefined()
    game = run(game, all, ...ready(...all))
    expect(game.minigame?.actor).toBe('c')
  })

  it('förbrukas aldrig utan verkan: inte utan att vara utpekad, utan val eller med sig själv', () => {
    const game = preparing({ advantages: { b: [pass] } })
    expect(play(game, useUp(), context())).toBeUndefined()
    expect(play(game, useUp(3), context())).toBeUndefined()
    for (const target of [undefined, 2, 4]) expect(play(holding(), useUp(target), context())).toBeUndefined()
    // Inte heller när någon annan är utpekad.
    expect(play(pointed({ advantages: { a: [point], c: [pass] } }), useUp(1, 'c'), context())).toBeUndefined()
  })

  it('den utpekade som redan var redo får trycka Redo igen efter sitt val', () => {
    const game = run(preparing({ advantages: { a: [point], b: [pass] } }), all, ...ready('b', 'c'),
      { type: 'use', player: 'a', advantage: 'p' }, { type: 'point', player: 'a', seat: 2 }, ...ready('a'))
    expect(game.minigame).toBeUndefined()
    expect(game.ready).toEqual(['c', 'a'])
  })

  it('går vidare till en ny: den som skickat vidare kan inte få tillbaka uppgiften', () => {
    const game = run(pointed({ advantages: { a: [point], b: [pass], c: [{ ...pass, id: 'g' }] } }), all, useUp(3))
    expect(view(game, 'c').escape!.choices).toEqual([1])
  })
})

describe('betala dubbelt (#494)', () => {
  it('kostar dubbla priset en gång, och den som pekade väljer igen bland de andra', () => {
    let game = pointed()
    expect(view(game, 'b').escape).toEqual({ price: 40, choices: [1, 3] })
    game = run(game, all, payFree())
    expect(game.coins?.b).toBe(60)
    expect(play(game, payFree(), context())).toBeUndefined()
    expect(view(game, 'a').pointing).toEqual({ by: 1, choices: [1, 3] })
    expect(play(game, { type: 'point', player: 'a', seat: 2 }, context())).toBeUndefined()
    game = run(game, all, { type: 'point', player: 'a', seat: 3 }, ...ready(...all))
    expect(game.minigame?.actor).toBe('c')
  })

  it('den som inte har råd och saknar Friköp får göra uppgiften', () => {
    const game = pointed({ coins: { b: 39 } })
    expect(view(game, 'b').escape).toBeUndefined()
    expect(play(game, payFree(), context())).toBeUndefined()
    expect(run(game, all, ...ready(...all)).minigame?.actor).toBe('b')
  })

  it('finns ingen annan att välja går det inte att betala', () => {
    const game = { ...pointed(), left: ['a', 'c'] }
    expect(view(game, 'b').escape).toBeUndefined()
    expect(play(game, payFree(), context())).toBeUndefined()
  })

  it('bara den utpekade kan betala, och inte medan spelet är pausat', () => {
    expect(play(pointed(), payFree('c'), context())).toBeUndefined()
    expect(play({ ...pointed(), paused: true }, payFree(), context())).toBeUndefined()
  })

  it('försvinner den som valde får den betalande ändå inte visa första charaden', () => {
    for (let i = 0; i < 20; i++) {
      let game = run(pointed(), all, payFree())
      game = run(game, ['b', 'c'], { type: 'leave', player: 'a' }, ...ready('b', 'c'))
      expect(game.minigame?.actor).toBe('c')
    }
  })
})

describe('den lottade visaren med Friköp (#557)', () => {
  const four = ['a', 'b', 'c', 'd']
  const started = (players = four): { game: Game, actor: string } => {
    const game = run(preparing({ advantages: undefined }, players), players, ...ready(...players))
    const actor = game.minigame!.actor
    return { game: { ...game, advantages: { [actor]: [pass] } }, actor }
  }
  const at = (game: Game, now: number, players = four) => play(game, { type: 'use', player: game.minigame!.actor, advantage: 'f' }, context(players, now))

  it('lottar en annan innan charaden visas, förbrukar en gång och klockan börjar om', () => {
    const { game, actor } = started()
    expect(view(game, actor, 1000).escape).toEqual({ pass: 'f', choices: [] })
    const next = at(game, 5000)!
    expect(next.minigame!.actor).not.toBe(actor)
    expect(next.minigame!.deadline).toBeGreaterThan(game.minigame!.deadline)
    expect(next.minigame!.cards[actor]).toContainEqual(expect.any(String))
    expect(next.minigame!.cards[next.minigame!.actor]).toBeUndefined()
    expect(next.series!.shown).toEqual([next.minigame!.actor])
    expect(next.advantages![actor]).toEqual([])
    expect(play(next, { type: 'use', player: actor, advantage: 'f' }, context(four, 5000))).toBeUndefined()
  })

  it('den som har använt Friköp lottas inte igen för samma omgång', () => {
    const { game: first, actor } = started(['a', 'b'])
    let game = at(first, 2000, ['a', 'b'])!
    const second = game.minigame!.actor
    game = { ...game, advantages: { [second]: [pass] } }
    expect(second).not.toBe(actor)
    expect(view(game, second, 2000).escape).toBeUndefined()
    expect(at(game, 2000, ['a', 'b'])).toBeUndefined()
    expect(game.advantages![second]).toEqual([pass])
  })

  it('går inte när charaden visas, och inte att betala sig fri från lotten', () => {
    const { game, actor } = started()
    const showing = game.minigame!.deadline - 120000
    expect(view(game, actor, showing).escape).toBeUndefined()
    expect(at(game, showing)).toBeUndefined()
    expect(play({ ...game, coins: { [actor]: 500 } }, payFree(actor), context(four))).toBeUndefined()
  })

  it('en utpekad visare som skickar vidare: TV:n får det nya namnet', () => {
    let game = run(preparing({ advantages: { a: [point], b: [pass] } }), all, { type: 'use', player: 'a', advantage: 'p' }, { type: 'point', player: 'a', seat: 2 }, ...ready(...all))
    expect(game.minigame!.actor).toBe('b')
    game = play(game, useUp(), context())!
    expect(view(game, undefined, 1000).pointing!.target).toBe(view(game, undefined, 1000).minigame!.actor)
    expect(game.minigame!.actor).not.toBe('b')
  })
})
