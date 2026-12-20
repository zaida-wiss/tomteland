import { expect, it } from 'vitest'
import { newGame, play, view } from './engine.js'

// Testgräns: spelmotorns kommandon från TV:n (värden) via play() och view().
function firstRound(players: string[]) {
  let game = play(newGame(), { type: 'start', players })!
  for (const player of players) game = play(game, { type: 'done', player })!
  const context = { now: 1000, online: players }
  game = play(game, { type: 'next', player: players[0] }, context)!
  // Would you rather spelas först; de här testerna gäller första rundan, så TV:n hoppar över det.
  game = play(game, { type: 'host', action: 'skip' }, context)!
  for (const player of players) game = play(game, { type: 'ready', phase: game.phase, player }, context)!
  return game
}

it('TV:n kan pausa hela spelet och fortsätta direkt utan omröstning', () => {
  const online = ['a', 'b', 'c']
  const game = firstRound(online)
  const context = { now: 5000, online }
  const paused = play(game, { type: 'host', action: 'pause' }, context)!
  expect(view(paused).paused).toBe(true)
  expect(play(paused, { type: 'host', action: 'pause' }, context)).toBeUndefined()
  const resumed = play(paused, { type: 'host', action: 'resume' }, { ...context, now: 9000 })!
  expect(view(resumed).paused).toBe(false)
  expect(view(resumed).starters).toBe(0)
  expect(play(resumed, { type: 'host', action: 'resume' }, context)).toBeUndefined()
})

it('TV:n kan börja om spelet och hamnar i lobbyn utan poäng eller minispel', () => {
  const online = ['a', 'b', 'c']
  const game = firstRound(online)
  const context = { now: 5000, online }
  const restarted = play(game, { type: 'host', action: 'restart' }, context)!
  expect(restarted).toEqual(newGame())
  expect(view(restarted).phase).toBe('lobby')
  expect(play(newGame(), { type: 'host', action: 'restart' }, context)).toBeUndefined()
})

it('TV:n kan hoppa över pågående minispel utan vinnare och utan belöning', () => {
  const online = ['a', 'b', 'c']
  const game = firstRound(online)
  const context = { now: 5000, online }
  expect(game.minigame?.finished).toBe(false)
  const skipped = play(game, { type: 'host', action: 'skip' }, context)!
  expect(skipped.minigame).toMatchObject({ finished: true })
  expect(skipped.minigame).not.toHaveProperty('winner')
  expect(skipped.coins ?? {}).toEqual({})
  expect(play(skipped, { type: 'host', action: 'skip' }, context)).toBeUndefined()
  expect(play(newGame(), { type: 'host', action: 'skip' }, context)).toBeUndefined()
})

it('TV:n kan ta bort en spelare så att spelet går vidare utan hens poäng', () => {
  const online = ['a', 'b', 'c']
  const game = firstRound(online)
  const context = { now: 5000, online }
  const removed = play(game, { type: 'host', action: 'remove', seat: 2 }, context)!
  expect(removed.left).toEqual(['b'])
  expect(view(removed).players).toBe(2)
  expect(removed.coins?.b).toBeUndefined()
  for (const seat of [0, 4, 1.5, undefined]) {
    expect(play(game, { type: 'host', action: 'remove', seat }, context)).toBeUndefined()
  }
  expect(play(removed, { type: 'host', action: 'remove', seat: 2 }, context)).toBeUndefined()
})

it('TV:n går vidare från introt när alven pratat klart, utan att spelarna trycker Klar', () => {
  const players = ['a', 'b']
  const context = { now: 1000, online: players }
  const intro = play(newGame(), { type: 'start', players })!
  const wyr = play(intro, { type: 'host', action: 'introdone' }, context)!
  // Efter introt spelas Would you rather, som TV:n kan hoppa över.
  expect(view(wyr).phase).toBe('intro')
  expect(view(wyr).wyr).toBeDefined()
  const next = play(wyr, { type: 'host', action: 'skip' }, context)!
  expect(view(next).phase).toBe('round-1')
  expect(view(next, 'a').preparation).toBeDefined()
  // Gäller bara i introt, och inte när spelet är pausat.
  expect(play(next, { type: 'host', action: 'introdone' }, context)).toBeUndefined()
  expect(play({ ...intro, paused: true }, { type: 'host', action: 'introdone' }, context)).toBeUndefined()
  expect(play(newGame(), { type: 'host', action: 'introdone' }, context)).toBeUndefined()
})
