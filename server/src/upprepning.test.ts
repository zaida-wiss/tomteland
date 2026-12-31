import { describe, expect, it } from 'vitest'
import { clueForSale, heardSentences } from './clueDeal.js'
import { clueManuscript, sentence } from './clues.js'
import { newGame, play, view, type Command, type Game } from './engine.js'

// #1364 (ägaren 2026-12-31): man får aldrig samma mening två gånger som ny ledtråd.
// Testgräns: play()/view(), clueForSale() och heardSentences().
const players = ['a', 'b', 'c']
const context = { now: 1000, online: players }
const peeks = (n: number) => Array.from({ length: n }, (_, i) => ({ id: 'f' + i, kind: 'peek' as const, price: 1 }))
const start = () => play(newGame(), { type: 'start', players })!
const tips = (counts: Record<string, number>) => Object.entries(counts).flatMap(([player, count]) =>
  Array.from({ length: count }, (_, text) => ({ player, phase: 'round-2' as const, rings: 1, text, answered: true as const })))
const preparing = (base: Game, heard: Record<string, number> = {}): Game =>
  ({ ...base, phase: 'round-3', ready: [], tips: tips(heard), advantages: { a: peeks(30) } })
const peek = (game: Game, target: number, nr = 0) =>
  play(game, { type: 'use', player: 'a', advantage: 'f' + nr, target } as Command, context) ?? game
const heardIds = (game: Game, player = 'a') => heardSentences(game, player).map(clue => clue.id)
// b får a:s samtal i annan ordning, så att Tjuvkika ger meningar ur a:s egna kommande samtal.
function shared(game: Game): Game {
  const own = game.mystery!.order.a!
  return { ...game, mystery: { ...game.mystery!, order: { a: own, b: [4, 3, 2, 1, 0, 7, 6, 5, 8].map(i => own[i]!), c: own } } }
}
const expectNoRepeats = (game: Game, player = 'a') => {
  const ids = heardIds(game, player)
  expect(ids).toEqual([...new Set(ids)])
  for (const clue of view(game, player).clues ?? []) expect(clue.text).not.toBe('')
}

describe('inga upprepade ledtrådar', () => {
  it('Tjuvkika ger bara meningarna man inte redan har', () => {
    // Ett samtal med två meningar, som i ett sparat spel från före #1328.
    const deal = shared(start()).mystery!
    const call = deal.bank!.slice(0, 2)
    const base: Game = { ...shared(start()), mystery: { ...deal, calls: [...deal.calls, call], order: { ...deal.order, b: [deal.calls.length, ...deal.order.b!.slice(1)] } } }
    const game = peek({ ...preparing(base, { b: 1 }), bought: { a: [call[0]!] } }, 2)
    const answer = view(game, 'a').answer!
    expect(answer.text).not.toContain(sentence(call[0]!))
    expect(answer.text).toContain(sentence(call[1]!))
    expectNoRepeats(game)
  })

  it('hörda meningar ur ett eget samtal kommer inte igen med Tjuvkika', () => {
    const base = shared(start())
    const { calls, order } = base.mystery!
    const mine = calls[order.a![0]!]![0]!
    const news = base.mystery!.bank![0]!
    const game = peek(preparing({ ...base, mystery: { ...base.mystery!, calls: [...calls, [mine, news]], order: { ...order, b: [calls.length, ...order.b!.slice(1)] } } }, { a: 1, b: 1 }), 2)
    expect(view(game, 'a').answer!.text).not.toContain(sentence(mine))
    expect(view(game, 'a').answer!.text).toContain(sentence(news))
    expectNoRepeats(game)
  })

  it('ett eget samtal som redan är tjuvkikat säger en annan ny, sann mening', () => {
    for (let run = 0; run < 20; run++) {
      // b har hört det som är a:s femte samtal.
      let game = peek(preparing(shared(start()), { b: 1 }), 2)
      expect(view(game, 'a').answer!.found).toBe(true)
      for (let heard = 1; heard <= 9; heard++) {
        game = { ...game, tips: tips({ a: heard, b: 1 }) }
        expectNoRepeats(game)
      }
      // Alla nio egna samtal och det tjuvkikade säger var och en något.
      expect(view(game, 'a').clues).toHaveLength(10)
      for (const clue of heardSentences(game, 'a')) expect(clue.out).not.toContain(game.mystery!.solution[clue.field])
    }
  })

  it('varken samtal, köp eller Tjuvkika upprepar något under ett helt spel', () => {
    for (let run = 0; run < 30; run++) {
      let game = preparing(start())
      let used = 0
      for (let round = 1; round <= 9; round++) {
        game = { ...game, tips: tips({ a: round, b: round, c: round }) }
        for (const target of [2, 3, 2]) game = peek(game, target, used++)
        const sold = clueForSale(game, 'a')
        if (sold !== undefined) {
          expect(heardIds(game)).not.toContain(sold)
          game = { ...game, bought: { ...game.bought, a: [...game.bought?.a ?? [], sold] } }
        }
        expectNoRepeats(game)
      }
    }
  })

  it('utan något nytt säljs inget samtal, men uppdraget går att köpa', () => {
    const base = start()
    // Allt som går att köpa är redan köpt (#1328: de fria samtalen räcker inte).
    const game: Game = { ...base, phase: 'round-3', tips: tips({ a: 9 }), coins: { a: 200 }, bought: { a: base.mystery!.bank! }, wait: { after: true, deadline: 100_000 } }
    expect(clueForSale(game, 'a')).toBeUndefined()
    expect(view(game, 'a', 1000).call).toEqual({ price: 50, coins: 200, open: false, none: true })
    expect(play(game, { type: 'call', player: 'a', villager: 'N05' }, context)).toBeUndefined()
    expect(play(game, { type: 'buymission', player: 'a' }, context)).toBeDefined()
  })

  it('har uppläsning när Tjuvkika inte har något nytt', () => {
    expect(clueManuscript()['ledtrad-inga-nya']).toBe('Här fanns det inga nya ledtrådar att hämta tyvärr.')
  })
})
