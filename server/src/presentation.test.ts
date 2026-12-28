import { expect, it } from 'vitest'
import { newGame, play, view } from './engine.js'

// #9 + #15 + #1135: introt berättar ingenting om byborna eller vem som hör ihop med vem. Larmet kommer först efter Would you rather.
it('introt presenterar varken byborna eller vem som är granne med vem, och larmet kommer senare', () => {
  const players = ['private-member-a', 'private-member-b']
  let game = play(newGame(), { type: 'start', players, tone: 'family' })!
  expect(view(game).story).toBeUndefined()
  expect(view(game)).not.toHaveProperty('cast')
  expect(JSON.stringify(view(game))).not.toMatch(/granne med|hjälper till hos|bagaren|postbudet|snickaren/i)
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

it('skickar nissarnas namn till alla', () => {
  const players = ['a', 'b']
  const game = play(newGame(), { type: 'start', players, tone: 'family' })!
  const names = ['Kaos-Nisse', 'Busnisse']
  expect(view(game, undefined, 0, names).names).toEqual(names)
  expect(view(game, 'a', 0, names).names).toEqual(names)
})
