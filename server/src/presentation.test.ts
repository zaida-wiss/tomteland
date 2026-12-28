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
  // Under Would you rather, minispel 1, presenteras ingen. Larmet kommer när det är slut.
  const context = { now: 1000, online: players }
  game = play(game, { type: 'next', player: players[1] }, context)!
  expect(game.wyr).toBeDefined()
  // Ägaren 2026-12-28 (#1132): ingen presentation av byns invånare samtidigt som ett minispel.
  expect(view(game).story).toBeUndefined()
  // Förbi Would you rather och resultatlistan (#760).
  game = play(game, { type: 'host', action: 'skip' }, context)!
  game = play(game, { type: 'host', action: 'skip' }, context)!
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

// Alla nissar och alla bybor presenteras på TV:n i introt, utan att röja vem som är skyldig eller vem som larmar.
it('TV:n får rollbesättningen i introt: varje nisse med sin bybo och hela byns bybor', () => {
  const players = ['private-a', 'private-b', 'private-c']
  let game = play(newGame(), { type: 'start', players, tone: 'family' })!
  const cast = view(game).cast!
  expect(cast.nissar.map(n => n.seat)).toEqual([1, 2, 3])
  for (const n of cast.nissar) expect(n.relation).toMatch(/^(hjälper till hos|är granne med) (bagaren|postbudet|snickaren)$/)
  expect(cast.byborna).toEqual(['bagaren', 'postbudet', 'snickaren'])
  const text = JSON.stringify(cast)
  expect(text).not.toContain('private')
  expect(text).not.toMatch(/skyldig|culprit|solution/i)
  expect(view(game, players[0])).not.toHaveProperty('cast')
  for (const player of players) game = play(game, { type: 'done', player })!
  game = play(game, { type: 'next', player: players[0] })!
  expect(view(game)).not.toHaveProperty('cast')
})
