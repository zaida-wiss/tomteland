import { expect, it } from 'vitest'
import { devJump, DEV_PLACES, type DevPlace } from './devJump.js'
import { newGame, play, view } from './engine.js'

const players = ['a', 'b']
const jump = (place: DevPlace, from = newGame()) => devJump(from, players, place, 1000)!

it('går till lobbyn och introt', () => {
  expect(jump('lobby')).toEqual(newGame())
  expect(jump('intro')).toMatchObject({ phase: 'intro', players })
})

it('går till Would you rather', () => {
  expect(jump('wyr').wyr).toBeDefined()
})

it('går till julcharadens start, pågående spel och resultat', () => {
  const start = jump('charades-start')
  expect(start).toMatchObject({ phase: 'round-2', ready: [] })
  expect(start.minigame).toBeUndefined()
  expect(jump('charades-play').minigame).toMatchObject({ finished: false })
  expect(jump('charades-result').minigame).toMatchObject({ finished: true })
})

it('går till Rita-gissa, där den första spelaren har startat en tur', () => {
  expect(jump('drawing').drawing).toMatchObject({ drawer: 'a', stage: 'waiting' })
})

it('går till Sorteringskampen, där förberedelsen har börjat', () => {
  const game = jump('sorting')
  expect(game.phase).toBe('round-2')
  expect(view(game, undefined, 1000).sorting).toMatchObject({ stage: 'preparation', remaining: 60000 })
})

it('går till Gissa tiden, där nedräkningen har börjat', () => {
  const game = jump('timing')
  expect(game.phase).toBe('round-2')
  expect(view(game, undefined, 1000).timing).toEqual({ stage: 'countdown', countdown: 10000, stopped: [] })
})

it('går till gissningen med pengar nog att gissa', () => {
  const game = jump('guess')
  expect(game.phase).toBe('round-7')
  expect(view(game, 'a').guess?.canGuess).toBe(true)
  expect(view(game, 'b').guess?.canGuess).toBe(true)
})

it('går till auktionen efter första minispelet, där alla har pengar att bjuda (#491)', () => {
  const game = jump('auction')
  expect(game.phase).toBe('round-2')
  for (const player of players) {
    const auction = view(game, player, 1000).auction
    expect(auction).toMatchObject({ resolved: false, acted: [] })
    expect(auction!.me!.balance).toBeGreaterThan(0)
  }
})

it('går till finalen', () => {
  expect(jump('final').phase).toBe('final')
})

it('går att hoppa bakåt från vilket ställe som helst', () => {
  for (const place of DEV_PLACES) expect(jump('intro', jump(place))).toMatchObject({ phase: 'intro', done: [] })
})

it('kräver två spelare utom för lobbyn', () => {
  expect(devJump(newGame(), ['a'], 'intro', 1000)).toBeUndefined()
  expect(devJump(newGame(), [], 'lobby', 1000)).toEqual(newGame())
})

it('går till varje runda från två till tio, så att platsen är den som väljs', () => {
  for (let round = 2; round <= 10; round++) {
    const place = `round-${round}` as DevPlace
    expect(DEV_PLACES).toContain(place)
    expect(jump(place).phase).toBe(place)
  }
})

it('har en plats för lobbyn, introt, varje runda och finalen', () => {
  const expected = ['lobby', 'intro', ...Array.from({ length: 9 }, (_, i) => `round-${i + 2}`), 'final']
  for (const place of expected) expect(DEV_PLACES).toContain(place)
})

// Steg inom en plats (#734): väntan efter minispelet och detektivläget före platsen.
it('stannar i väntan efter minispelet, där avslöjandena och auktionen väntar', () => {
  for (const place of ['timing', 'sorting', 'reaction', 'bet', 'letters'] as const) {
    const game = devJump(newGame(), players, place, 1000, [], 'after')!
    expect(game.wait).toMatchObject({ after: true })
  }
})

it('väntan efter minispelet öppnar auktionen när fönstret tar slut', () => {
  const game = devJump(newGame(), players, 'timing', 1000, [], 'after')!
  const later = play(game, { type: 'timeout' }, { now: 1000 + 180_000 + 1, online: players })!
  expect(later.auction).toBeDefined()
})

it('stannar i detektivläget före platsen, med tre minuter kvar', () => {
  for (const place of ['round-2', 'timing', 'bet'] as const) {
    const game = devJump(newGame(), players, place, 1000, [], 'detective')!
    expect(game.wait).toMatchObject({ after: false })
  }
})

it('ett steg som inte finns på platsen ger platsen utan steg', () => {
  expect(devJump(newGame(), players, 'intro', 1000, [], 'after')).toMatchObject({ phase: 'intro' })
})
