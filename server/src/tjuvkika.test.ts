import { describe, expect, it } from 'vitest'
import { SOLD_ITEMS } from './auction.js'
import { possibilities, sentence } from './clues.js'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { NISSE_IDS } from './nisseTexter.js'
import { sampleCatalogue } from './story-blocks.js'

// Tjuvkika (#497, FORDELAR_SPEC): välj en spelare och få hens nyaste ledtråd som man inte redan har.
const players = ['a', 'b', 'c']
const context = { now: 1000, online: players }
const own = [{ id: 'f', kind: 'peek' as const, price: 10 }]
const start = (all = players) => play(newGame(), { type: 'start', players: all })!
// Förberedelsen ”Snart minispel”. `heard` är hur många fria samtal var och en har lyssnat klart på.
function preparing(heard: Record<string, number> = {}, base = start()): Game {
  const tips = Object.entries(heard).flatMap(([player, count]) => Array.from({ length: count }, (_, text) =>
    ({ player, phase: 'round-2' as const, rings: 1, text, answered: true as const })))
  return { ...base, phase: 'round-3', ready: [], tips, advantages: { a: own } }
}
const use = (target: number, player = 'a'): Command => ({ type: 'use', player, advantage: 'f', target })
const peek = (game: Game, target = 2) => play(game, use(target), context)!
const textOf = (game: Game, ref: number) => game.mystery!.calls[ref]!.map(sentence).join(' ')
const nth = (game: Game, player: string, k: number) => game.mystery!.order[player]![k]!
// Samma ordning för alla skulle göra att b aldrig har något nytt. Sätt den så att testen går likadant varje gång.
function ordered(game: Game): Game {
  // Alla får a:s nio samtal (#1266: annars har var och en egna), b i annan ordning.
  const own = game.mystery!.order.a!
  return { ...game, mystery: { ...game.mystery!, order: { a: own, b: [4, 3, 2, 1, 0, 7, 6, 5, 8].map(i => own[i]!), c: own } } }
}

describe('Tjuvkika', () => {
  it('säljs på auktionen', () => expect(SOLD_ITEMS).toContain('peek'))

  it('ger den valda spelarens nyaste ledtråd, och ingen annan vy innehåller den', () => {
    const game = peek(preparing({ a: 1, b: 2 }, ordered(start())))
    const text = textOf(game, nth(game, 'b', 1))
    expect(view(game, 'a').answer).toMatchObject({ kind: 'peek', seat: 2, found: true, text: expect.stringContaining(text), clip: expect.any(String) })
    expect(view(game, 'a').clues!.map(clue => clue.text)).toContain(text)
    expect(view(game, 'b').answer).toBeUndefined()
    for (const other of [undefined, 'c']) {
      expect(view(game, other).answer).toBeUndefined()
      expect(JSON.stringify(view(game, other).clues ?? [])).not.toContain(text)
    }
    expect(view(game, 'a').advantages).toEqual([])
  })

  it('hoppar över det man redan har', () => {
    // a har ledtråd 0, b:s nyaste är 0 och den näst nyaste 1... b har hört 4, 3, 2, 1, 0.
    const game = peek(preparing({ a: 2, b: 5 }, ordered(start())))
    expect(view(game, 'a').answer!.text).toContain(textOf(game, nth(game, 'a', 2)))
  })

  it('nyaste räknas efter när den hördes, även en tjuvkikad', () => {
    // b har hört sitt fria samtal (ledtråd 4) och sedan c:s (ledtråd 5) via Tjuvkika.
    let game = preparing({ b: 1 }, ordered(start()))
    game = { ...game, advantages: { a: own, b: own }, tips: [...game.tips!, ...Array.from({ length: 6 }, (_, text) => ({ player: 'c', phase: 'round-2' as const, rings: 1, text, answered: true as const }))] }
    game = play(game, use(3, 'b'), context)!
    expect(view(peek(game), 'a').answer!.text).toContain(textOf(game, nth(game, 'a', 5)))
  })

  it('finns ingen ny ledtråd får man veta det, fördelen är kvar och sammanställningen säger det en gång', () => {
    let game = peek(preparing({ b: 0 }))
    game = peek(game)
    expect(view(game, 'a').answer).toEqual({ kind: 'peek', nr: 2, seat: 2, found: false })
    expect(view(game, 'a').advantages).toEqual(own)
    expect(view({ ...game, ready: undefined, summary: 'scores' }).result!.advantages).toEqual([{ seat: 1, kind: 'peek', gave: false }])
  })

  it('sammanställningen visar vem och att den gav något, aldrig ledtråden', () => {
    const game = peek(preparing({ b: 1 }))
    const scores = view({ ...game, ready: undefined, summary: 'scores' })
    expect(scores.result!.advantages).toEqual([{ seat: 1, kind: 'peek', gave: true }])
    expect(JSON.stringify(scores)).not.toContain(textOf(game, nth(game, 'b', 0)))
  })

  it('aldrig den sista ledtråden, så att ingen lösning blir entydig före sista varvet', () => {
    const all = preparing({ b: 9 })
    let game: Game = { ...all, advantages: { a: Array.from({ length: 10 }, (_, i) => ({ id: 'f' + i, kind: 'peek' as const, price: 1 })) } }
    for (let i = 0; i < 10; i++) game = play(game, { type: 'use', player: 'a', advantage: 'f' + i, target: 2 }, context) ?? game
    const got = view(game, 'a').clues!
    expect(got.map(clue => clue.text)).not.toContain(textOf(game, nth(game, 'b', 8)))
    const pack = sampleCatalogue.packs.find(p => p.tone === 'family')!
    const choices = { culprit: [...NISSE_IDS], item: pack.items, place: pack.places, motive: pack.motives }
    // Är en del av ett samtal redan känd ger Tjuvkika bara resten, under meningarnas ID:n (#1364).
    const heard = got.flatMap(clue => (game.mystery!.calls[Number(clue.id)] ?? clue.id.split('+')).map(id => game.mystery!.clues[id]!))
    expect(possibilities(choices, heard)).toBeGreaterThan(1)
  })

  it('ger ledtråden också när alla andra redan har köpt den (ingen spridningsgräns, #1328)', () => {
    let game = preparing({ c: 1 }, ordered(start()))
    game = { ...game, bought: { b: [nth(game, 'c', 0)], c: [nth(game, 'c', 0)] } }
    game = peek(game, 3)
    expect(view(game, 'a').answer!.found).toBe(true)
  })

  it('svaret försvinner när man lämnar platsen', () => {
    let game = peek(preparing({ b: 1 }))
    // Svaret visas när som helst (#1369), så platsen lämnas på riktigt: alla trycker Klar och Nästa.
    game = { ...game, ready: undefined, done: [...game.players] }
    game = play(game, { type: 'next', player: 'a' })!
    expect(view(game, 'a').answer).toBeUndefined()
  })
})
