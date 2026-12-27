import { expect, it } from 'vitest'
import { newGame, play, view } from './engine.js'

const players = ['a','b','c','d']
const context = { online: players, now: 1000 }

function firstRound() {
  let game = play(newGame(), { type: 'start', players })!
  for (const player of players) game = play(game, { type: 'done', player })!
  game = play(game, { type: 'next', player: 'a' }, context)!
  // Would you rather spelas först; de här testerna gäller första rundan.
  // Förbi resultatlistan (#760) och skärmen med vad som har hänt (#946).
  game = play(game, { type: 'host', action: 'skip' }, context)!
  game = play(game, { type: 'host', action: 'skip' }, context)!
  game = play(game, { type: 'host', action: 'skip' }, context)!
  // Förbi de tre minuterna före minispelet (#322).
  return play(game, { type: 'host', action: 'skip' }, context)!
}

// TV and mobile views must agree on who is ready before the timed game.
it('väntar in alla före tidtagning och visar saknade platser utan spelaridentiteter', () => {
  let game = firstRound()
  expect(view(game).preparation?.missing).toEqual([1, 2, 3, 4])
  for (const player of players.slice(0, 3)) {
    game = play(game, { type: 'ready', phase: 'round-2', player }, context)!
    expect(view(game, player).preparation?.ready).toBe(true)
  }
  expect(view(game).preparation?.missing).toEqual([4])
  expect(view(game).minigame).toBeUndefined()
  expect(play(game, { type: 'done', player: 'd' }, context)).toBeUndefined()
  expect(play(game, { type: 'ready', phase: 'round-3', player: 'd' }, context)).toBeUndefined()
  game = play(game, { type: 'ready', phase: 'round-2', player: 'd' }, context)!
  expect(view(game).preparation).toBeUndefined()
  expect(view(game, 'a', 1000).minigame?.remaining).toBe(120000)
})

it('kräver en aktiv strikt majoritet även om en mobil saknas och startar bara med redo spelare', () => {
  let game = firstRound()
  const connected = { ...context, online: players.slice(0, 3) }
  for (const player of connected.online) game = play(game, { type: 'ready', phase: game.phase, player }, connected)!
  for (const player of ['a','b']) game = play(game, { type: 'override', phase: game.phase, player }, connected)!
  expect(view(game).preparation?.votes).toBe(2)
  expect(play(game, { type: 'override', phase: game.phase, player: 'b' }, connected)).toBeUndefined()
  game = play(game, { type: 'override', phase: game.phase, player: 'c' }, connected)!
  expect(view(game, 'd').minigame?.spectator).toBe(true)
  expect(view(game, 'c').minigame?.spectator).toBe(false)
})
