import { expect, it } from 'vitest'
import { devJump, DEV_PLACES, type DevPlace } from './devJump.js'
import { newGame, view } from './engine.js'
import { MENU } from './mini.js'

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
  expect(jump('drawing').drawing).toMatchObject([{ drawer: 'a', stage: 'waiting' }])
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

it('stannar vid väntan efter platsens minispel (#734)', () => {
  for (const place of ['round-2', 'round-3', 'round-10'] as const) {
    const game = devJump(newGame(), players, place, 1000, [], 'wait')!
    expect(game.phase).toBe(place)
    expect(game.wait).toMatchObject({ after: true })
    expect(game.minigame).toMatchObject({ finished: true })
  }
})

it('stannar vid detektivläget före platsen (#734)', () => {
  for (const place of ['round-2', 'round-3', 'round-10'] as const) {
    const game = devJump(newGame(), players, place, 1000, [], 'detective')!
    expect(game.phase).toBe(place)
    // Ingen väntetid före minispelet längre (ägaren 2026-12-27): ankomsten är redo-steget.
    expect(game.wait).toBeUndefined()
    expect(view(game).preparation).toBeDefined()
  }
})

it('tar bara ett steg för en runda (#734)', () => {
  expect(devJump(newGame(), players, 'intro', 1000, [], 'wait')).toBeUndefined()
  expect(devJump(newGame(), players, 'final', 1000, [], 'detective')).toBeUndefined()
})

// Knapparna följer spelen och spelets gång: varje byggt minispel och varje skärm i spelordningen har en plats.
it('startar varje byggt minispel så som spelet gör (menyns lista)', () => {
  const expected: Record<string, (game: ReturnType<typeof jump>) => unknown> = {
    'gissa-tiden': game => game.timing, sorteringskampen: game => game.sorting, ballongtavling: game => game.sorting,
    reaktionsfoto: game => game.reaction, 'saker-pa-det-muntligt': game => game.bet, bokstavsgroten: game => game.letters, skridskolopp: game => game.race,
    'rita-gissa': game => game.drawingMatch, skridskor: game => game.skating, paketet: game => game.parcel
  }
  for (const { id } of MENU) {
    if (id === 'would-you-rather' || id === 'julcharader') continue
    expect(DEV_PLACES, id).toContain(id)
    expect(expected[id]?.(jump(id)), id).toBeDefined()
  }
})

it('spelar skridskoåkningen och paketet i Bara minispel, där de finns', () => {
  expect(jump('skridskor')).toMatchObject({ mode: 'mini', pick: 'skridskor' })
  expect(jump('skridskolopp')).toMatchObject({ mode: 'mini', pick: 'skridskolopp' })
  expect(jump('paketet')).toMatchObject({ mode: 'mini', pick: 'paketet' })
  expect(jump('paketet').parcel!.bangAt).toBe(16_000)
  expect(jump('intro', jump('skridskor')).mode).toBe('full')
})

it('går till resultatlistan efter Would you rather och sedan till vad som har hänt', () => {
  expect(jump('wyr-scores')).toMatchObject({ summary: 'wyr' })
  const news = jump('news')
  expect(news).toMatchObject({ news: true })
  expect(news.summary).toBeUndefined()
})

it('går till resultatlistan efter minispelet', () => {
  expect(jump('scores')).toMatchObject({ phase: 'round-2', summary: 'scores' })
})
