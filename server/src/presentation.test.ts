import { expect, it } from 'vitest'
import { newGame, play, view } from './engine.js'

// #9 + #15: only public roles and the correctly timed alarm belong on TV.
it('presenterar nissarna utan att röja händelsen eller identiteter före larmet', () => {
  const players = ['private-member-a', 'private-member-b']
  let game = play(newGame(), { type: 'start', players, tone: 'family' })!
  const intro = view(game).story
  expect(intro).toEqual({ relations: [
    expect.stringMatching(/^Nisse 1 .+/), expect.stringMatching(/^Nisse 2 .+/)
  ] })
  expect(JSON.stringify(intro)).not.toContain('private-member')
  expect(view(game, players[0]).story).toBeUndefined()
  for (const player of players) game = play(game, { type: 'done', player })!
  game = play(game, { type: 'next', player: players[1] })!
  expect(view(game).story).toEqual(intro)
  for (const player of players) game = play(game, { type: 'done', player })!
  game = play(game, { type: 'next', player: players[0] })!
  expect(view(game).story).toEqual({ alarm: expect.stringMatching(/^(Bagaren|Postbudet|Snickaren) slår larm/) })
})

it('använder nissarnas namn i berättelsen och skickar namnen till alla', () => {
  const players = ['a', 'b']
  const game = play(newGame(), { type: 'start', players, tone: 'family' })!
  const names = ['Kaos-Nisse', 'Busnisse']
  const tv = view(game, undefined, 0, names)
  expect(tv.story).toEqual({ relations: [
    expect.stringMatching(/^Kaos-Nisse .+/), expect.stringMatching(/^Busnisse .+/)
  ] })
  expect(tv.names).toEqual(names)
  expect(view(game, 'a', 0, names).names).toEqual(names)
})
