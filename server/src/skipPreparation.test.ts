import { expect, it } from 'vitest'
import { newGame, play, view, type Game } from './engine.js'

// Testgräns (#731): play() och view(). TV:n går förbi Snart minispel när en mobil inte svarar.
const players = ['a', 'b', 'c', 'd']
const context = { online: players, now: 1000 }
const skip = { type: 'host', action: 'skip', step: 'preparation' } as const

function preparing(ready: string[]) {
  let game = play(newGame(), { type: 'start', players })!
  game = play(game, { type: 'host', action: 'introdone' }, context)!
  // Förbi Would you rather och de tre minuterna före minispelet.
  // Förbi resultatlistan (#760) och skärmen med vad som har hänt (#946).
  game = play(game, { type: 'host', action: 'skip' }, context)!
  game = play(game, { type: 'host', action: 'skip' }, context)!
  game = play(game, { type: 'host', action: 'skip' }, context)!
  game = play(game, { type: 'host', action: 'skip' }, context)!
  for (const player of ready) game = play(game, { type: 'ready', phase: game.phase, player }, context)!
  return game
}

it('startar minispelet med dem som har tryckt Redo när de är minst två', () => {
  const game = play(preparing(['a', 'b']), skip, context)!
  expect(view(game).preparation).toBeUndefined()
  expect(view(game, 'a', 1000).minigame).toMatchObject({ finished: false, spectator: false })
  expect(view(game, 'b', 1000).minigame?.spectator).toBe(false)
  expect(view(game, 'c', 1000).minigame?.spectator).toBe(true)
})

it('räknar inte den som tryckte Redo men sedan kopplade från', () => {
  const game = play(preparing(['a', 'b']), skip, { ...context, online: ['a', 'c', 'd'] })!
  expect(view(game).preparation).toBeUndefined()
  expect(view(game).minigame).toBeUndefined()
})

it.each([[[]], [['a']]])('hoppar över minispelet när färre än två är redo (%j), och spelet går vidare', ready => {
  let game = play(preparing(ready), skip, context)!
  expect(view(game).preparation).toBeUndefined()
  expect(view(game).minigame).toBeUndefined()
  expect(view(game).wait).toBeUndefined()
  for (const player of players) game = play(game, { type: 'done', player }, context)!
  expect(play(game, { type: 'next', player: 'a' }, context)!.phase).toBe('round-3')
})

it('öppnar gissningen även när sjätte minispelet hoppas över', () => {
  const sixth: Game = { ...preparing([]), phase: 'round-6' }
  expect(view(sixth).guessOpen).toBe(false)
  expect(view(play(sixth, skip, context)!).guessOpen).toBe(true)
})

it('gör ingenting under paus, utanför Snart minispel eller utan att TV:n visade det steget', () => {
  const game = preparing(['a', 'b'])
  expect(play({ ...game, paused: true }, skip, context)).toBeUndefined()
  expect(play(game, { type: 'host', action: 'skip' }, context)).toBeUndefined()
  // Alla hann trycka Redo medan TV:n frågade: det sena skippet får inte avbryta minispelet.
  const started = play(preparing(['a', 'b', 'c']), { type: 'ready', phase: 'round-2', player: 'd' }, context)!
  expect(view(started).minigame).toBeDefined()
  expect(play(started, skip, context)).toBeUndefined()
})
