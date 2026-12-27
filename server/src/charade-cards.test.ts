import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { charadePrompts, childPrompts, charadeManuscript } from './charades.js'
import { cardSymbols } from './charadeCards.js'
import { newGame, play, view, type Game, type RoundContext } from './engine.js'

// Testgräns: play() och view() för bildkorten i julcharader (#906, julcharader.md "Gissa på bildkort").
const three = ['a', 'b', 'c']
// Nedräkning 3 s och läsning 10 s: klockan går från 14 000.
const CLOCK = 14000

function started(players: string[], child: string[] = []): Game {
  const context = { now: 1000, online: players, child }
  let game = play(newGame(), { type: 'start', players })!
  for (const player of players) game = play(game, { type: 'done', player })!
  game = play(game, { type: 'next', player: players[0] }, context)!
  // Förbi resultatlistan (#760) och skärmen med vad som har hänt (#946).
  game = play(game, { type: 'host', action: 'skip' }, context)!
  game = play(game, { type: 'host', action: 'skip' }, context)!
  game = play(game, { type: 'host', action: 'skip' }, context)!
  game = play(game, { type: 'host', action: 'skip' }, context)!
  for (const player of players) game = play(game, { type: 'ready', phase: game.phase, player }, context)!
  return game
}

const ctx = (now: number, online = three, child: string[] = []): RoundContext => ({ now, online, child })
const seen = (game: Game, player: string | undefined, now = CLOCK) => view(game, player, now).minigame!
const prompt = (game: Game, now = CLOCK) => seen(game, 'a', now).prompt!
const cards = (game: Game, player: string, now = CLOCK) => seen(game, player, now).cards!
const right = (game: Game, player: string, now = CLOCK) => cards(game, player, now).find(card => card.text === prompt(game, now))!.id
const wrong = (game: Game, player: string, now = CLOCK) => cards(game, player, now).find(card => card.text !== prompt(game, now))!.id
const tap = (game: Game, player: string, card: string, now: number, context = ctx(now)) =>
  play(game, { type: 'charadeguess', phase: game.phase, player, card }, context)

describe('symboler och bildfiler', () => {
  const lists = { ...charadePrompts, child: childPrompts }

  it('varje fras i fraslistan har en symbol', () => {
    const phrases = readFileSync('docs/specs/minispel/JULCHARADER_FRASER.md', 'utf8')
    for (const [list, texts] of Object.entries(lists)) {
      expect(cardSymbols[list as keyof typeof lists]).toHaveLength(texts.length)
      for (const [index, text] of texts.entries()) {
        expect(phrases).toContain(text)
        expect(cardSymbols[list as keyof typeof lists][index], text).toMatch(/\p{Extended_Pictographic}/u)
      }
    }
  })

  it('barnfrasernas symboler är unika', () => {
    expect(new Set(cardSymbols.child).size).toBe(childPrompts.length)
  })

  it('kortets id är listan och frasens nummer, så att en bild kan läggas in utan kodändring', () => {
    const game = started(three)
    for (const card of cards(game, 'b')) {
      const [, list, number] = /^(family|traditional|playful|child)-(\d\d)$/.exec(card.id)!
      expect(lists[list as keyof typeof lists][Number(number) - 1]).toBe(card.text)
      expect(card.symbol).toBe(cardSymbols[list as keyof typeof lists][Number(number) - 1])
    }
  })
})

describe('uppläsning av korten (#928)', () => {
  it('varje kort har klippet som läser just kortets fras', () => {
    const game = started(three)
    for (const card of cards(game, 'b')) expect(charadeManuscript()[card.clip]).toBe(card.text)
  })
})

describe('korten', () => {
  it('ger en vuxen 20 kort och ett barn 10, med exakt ett rätt och inga dubbletter, ur samma lista', () => {
    const game = started(three, ['c'])
    for (const [player, count] of [['b', 20], ['c', 10]] as const) {
      const own = cards(game, player)
      expect(own).toHaveLength(count)
      expect(new Set(own.map(card => card.id)).size).toBe(count)
      expect(own.filter(card => card.text === prompt(game))).toHaveLength(1)
      expect(new Set(own.map(card => card.id.split('-')[0])).size).toBe(1)
    }
  })

  it('när ett barn visar är alla kort barnfraser', () => {
    const game = started(three, ['a'])
    for (const card of cards(game, 'b')) expect(childPrompts).toContain(card.text)
  })

  it('bara de som får gissa får korten: aldrig TV:n eller den som visar, och inget säger vilket kort som är rätt', () => {
    const game = started(three)
    for (const who of [undefined, 'a']) expect(seen(game, who)).not.toHaveProperty('cards')
    expect(seen(game, undefined)).not.toHaveProperty('prompt')
    expect(seen(game, 'b')).not.toHaveProperty('prompt')
    expect(seen(game, 'b')).not.toHaveProperty('answer')
    for (const card of cards(game, 'b')) expect(Object.keys(card).sort()).toEqual(['clip', 'id', 'symbol', 'text'])
  })

  it('i lagspel får bara det egna laget kort, och andra lag kan inte trycka', () => {
    const players = ['a', 'b', 'c', 'd']
    const context = { now: CLOCK, online: players }
    const game = started(players)
    const actor = players[view(game, undefined, CLOCK).minigame!.actor - 1]
    const own = seen(game, actor).teams![seen(game, actor).team! - 1].map(seat => players[seat - 1])
    const correct = seen(game, actor).prompt
    for (const player of players.filter(p => !own.includes(p))) {
      expect(seen(game, player)).not.toHaveProperty('cards')
      expect(tap(game, player, 'family-01', CLOCK, context)).toBeUndefined()
    }
    const mate = own.find(p => p !== actor)!
    expect(cards(game, mate).some(card => card.text === correct)).toBe(true)
  })

  it('går inte att trycka förrän klockan går, under paus eller efter tiden', () => {
    const game = started(three)
    const card = right(game, 'b')
    expect(tap(game, 'b', card, CLOCK - 1)).toBeUndefined()
    expect(tap(game, 'a', card, CLOCK)).toBeUndefined()
    expect(tap(game, 'b', 'saknas-99', CLOCK)).toBeUndefined()
    expect(tap(game, 'b', card, 134000)).toBeUndefined()
    const paused = play(game, { type: 'host', action: 'pause' }, ctx(CLOCK))!
    expect(tap(paused, 'b', card, CLOCK + 1)).toBeUndefined()
    expect(seen(paused, 'b')).not.toHaveProperty('cards')
  })
})

describe('fel och rätt tryck', () => {
  it('fel tryck låser bara den spelaren i 10 sekunder, och servern avvisar tryck under låset', () => {
    const game = started(three)
    const locked = tap(game, 'b', wrong(game, 'b'), CLOCK)!
    expect(seen(locked, 'b', CLOCK).lock!.ms).toBe(10000)
    expect(seen(locked, 'b', CLOCK + 4000).lock!.ms).toBe(6000)
    expect(seen(locked, 'c', CLOCK)).not.toHaveProperty('lock')
    expect(tap(locked, 'b', right(game, 'b'), CLOCK + 9999)).toBeUndefined()
    expect(tap(locked, 'c', right(game, 'c'), CLOCK + 1)).toBeDefined()
    expect(seen(locked, 'b', CLOCK + 10000)).not.toHaveProperty('lock')
    expect(tap(locked, 'b', right(game, 'b'), CLOCK + 10000)).toBeDefined()
    // Ett nytt fel ger ett nytt lås.
    const again = tap(locked, 'b', wrong(game, 'b'), CLOCK + 10000)!
    expect(seen(again, 'b', CLOCK + 10000).lock!.id).not.toBe(seen(locked, 'b', CLOCK).lock!.id)
  })

  it('pausen håller kvar låset', () => {
    const game = started(three)
    let locked = tap(game, 'b', wrong(game, 'b'), CLOCK)!
    locked = play(locked, { type: 'host', action: 'pause' }, ctx(CLOCK + 2000))!
    locked = play(locked, { type: 'host', action: 'resume' }, ctx(CLOCK + 60000))!
    expect(seen(locked, 'b', CLOCK + 60000).lock!.ms).toBe(8000)
  })

  it('första rätta trycket avslutar omgången, ger 50 var och visar svaret; senare tryck räknas inte', () => {
    const game = started(three)
    const answer = prompt(game)
    const card = right(game, 'c')
    const done = tap(game, 'b', right(game, 'b'), CLOCK)!
    expect(seen(done, undefined, CLOCK)).toMatchObject({ turn: 2, last: { winner: 2, answer }, scores: [1, 1, 0] })
    expect(seen(done, 'c', CLOCK).last).toEqual({ winner: 2, answer })
    expect(done.coins).toEqual({ a: 50, b: 50 })
    expect(tap(done, 'c', card, CLOCK + 1)).toBeUndefined()
  })

  it('när tiden går ut utan rätt tryck går spelet direkt vidare och svaret visas', () => {
    const game = started(three)
    const answer = prompt(game)
    const next = play(game, { type: 'timeout' }, ctx(134000))!
    expect(seen(next, undefined, 134000)).toMatchObject({ turn: 2, last: { answer } })
    expect(seen(next, undefined, 134000).last).not.toHaveProperty('winner')
    expect(next.coins).toBeUndefined()
  })
})
