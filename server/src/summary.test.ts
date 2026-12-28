import { expect, it } from 'vitest'
import { AUCTION_ITEMS } from './auction.js'
import { devJump } from './devJump.js'
import { newGame, play, view, type Game } from './engine.js'
import { narration } from './narration.js'
import { addEarned } from './result.js'

// #760: efter varje minispel visas utfallet, sedan resultatlistan, en sak i taget, tills alla har tryckt Klar.
const players = ['a', 'b', 'c']
const context = (online = players, now = 1000) => ({ now, online, auction: AUCTION_ITEMS })
const run = (game: Game, command: Parameters<typeof play>[1], online?: string[]) => play(game, command, context(online))!
const skip = (game: Game) => run(game, { type: 'host', action: 'skip' })
const klar = (game: Game, who = players, online?: string[]) => who.reduce((g, player) => run(g, { type: 'done', player }, online), game)
const playing = () => devJump(newGame(), players, 'letters', 1000)!
const finished = () => skip(playing())

it('när minispelet är slut visas bara utfallet, utan resultatlista, väntan eller auktion', () => {
  const tv = view(finished(), undefined, 1000)
  expect(tv.summary).toBe('outcome')
  expect(tv.letters?.finished).toBe(true)
  expect(tv.result).toBeUndefined()
  expect(tv.wait).toBeUndefined()
  expect(tv.auction).toBeUndefined()
})

it('när alla har tryckt Klar kommer resultatlistan för sig, utan minispelet', () => {
  let game = klar(finished(), ['a', 'b'])
  expect(view(game).summary).toBe('outcome')
  expect(view(game, undefined, 1000).doneSeats).toEqual([1, 2])
  expect(play(game, { type: 'next', player: 'a' }, context())).toBeUndefined()
  game = klar(game, ['c'])
  for (const player of [undefined, 'a']) {
    const seen = view(game, player, 1000)
    expect(seen.summary).toBe('scores')
    expect(seen.result?.rows).toHaveLength(3)
    expect(seen.letters).toBeUndefined()
    expect(seen.wait).toBeUndefined()
    expect(seen.auction).toBeUndefined()
    expect(seen.story).toBeUndefined()
    expect(seen.doneSeats).toEqual([])
  }
})

it('efter resultatlistan börjar väntan, och auktionen visar inget av resultatet', () => {
  let game = klar(klar(finished()))
  expect(view(game).summary).toBeUndefined()
  expect(view(game).result).toBeUndefined()
  expect(view(game, undefined, 1000).wait).toEqual({ after: true, remaining: 180000 })
  // Väntan visar bara väntan: utfallet har redan visats.
  for (const player of [undefined, 'a']) expect(view(game, player, 1000).letters).toBeUndefined()
  game = skip(game)
  const tv = view(game)
  expect(tv.auction).toBeDefined()
  expect(tv.result).toBeUndefined()
  expect(tv.letters).toBeUndefined()
})

it('en frånkopplad nisse stoppar varken utfallet eller resultatlistan', () => {
  let game = klar(finished(), ['a', 'b'])
  game = run(game, { type: 'sync' }, ['a', 'b'])
  expect(view(game).summary).toBe('scores')
  game = klar(game, ['a'], ['a'])
  expect(view(game).summary).toBeUndefined()
  expect(game.wait).toBeDefined()
})

it('den som lämnar väntas inte på', () => {
  const game = run(klar(finished(), ['a', 'b']), { type: 'leave', player: 'c' })
  expect(view(game).summary).toBe('scores')
})

it('TV:n kan alltid gå vidare, och paus håller kvar skärmen', () => {
  const list = skip(finished())
  expect(view(list).summary).toBe('scores')
  const paused = run(list, { type: 'host', action: 'pause' })
  expect(play(paused, { type: 'done', player: 'a' }, context())).toBeUndefined()
  expect(view(run(paused, { type: 'host', action: 'resume' })).summary).toBe('scores')
  expect(skip(list).wait).toMatchObject({ after: true })
})

it('berättaren är tyst på båda skärmarna', () => {
  expect(narration(finished())).toBeUndefined()
  expect(narration(skip(finished()))).toBeUndefined()
})

it('efter sista Would you rather-frågan kommer resultatlistan, sedan vad som har hänt, sedan auktionen', () => {
  let game = run(run(newGame(), { type: 'start', players }), { type: 'host', action: 'introdone' })
  game = skip(game)
  let tv = view(game)
  expect(tv.summary).toBe('scores')
  expect(tv.result?.rows).toHaveLength(3)
  expect(tv.story).toBeUndefined()
  expect(tv.narration).toBeUndefined()
  expect(play(game, { type: 'host', action: 'introdone' }, context())).toBeUndefined()
  game = klar(game)
  tv = view(game)
  expect(tv.news).toBe(true)
  expect(tv.result).toBeUndefined()
  expect(tv.summary).toBeUndefined()
  game = klar(game)
  expect(view(game).auction).toBeDefined()
  expect(view(game).result).toBeUndefined()
})

// #1101: resultatet visar bara det man kammade hem i minispelet. Misstänkt-vinsten för förra platsen hör inte dit.
it('pengar som betalas ut när platsen lämnas räknas inte till nästa minispel', () => {
  const before = { ...newGame(), players, phase: 'round-2' as const, coins: { a: 0 } }
  const after = { ...before, phase: 'round-3' as const, coins: { a: 100 }, earned: undefined }
  expect(addEarned(before, after).earned).toBeUndefined()
})

it('spelbrädet får veta vem som är klar på alla Klar-steg, inte bara på resultatskärmarna (#1122)', () => {
  const game: Game = { ...finished(), summary: undefined, news: undefined, done: ['a'] }
  expect(view(game).doneSeats).toEqual([1])
})
