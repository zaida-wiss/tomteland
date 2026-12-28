import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'

// #1140: TV:n visar skridskobanan i helskärm även före start och på resultatet. Testgräns: play() och view().
const players = ['a', 'b', 'c']
const now = 1000
const context = { now, online: players, draw: () => 0 }
const run = (game: Game, command: Command) => {
  const next = play(game, command, context)
  if (!next) throw new Error('nekat: ' + JSON.stringify(command))
  return next
}
const picked = (minigame: 'skridskolopp' | 'skridskor' | 'gissa-tiden') =>
  run(run(newGame(), { type: 'start', players, mode: 'mini' }), { type: 'host', action: 'pick', minigame })

describe('banan i vyn', () => {
  it.each(['skridskor', 'skridskolopp'] as const)('%s syns redan i förberedelsen', minigame => {
    expect(view(picked(minigame), undefined, now).bana).toBe(minigame)
  })
  it('finns kvar på resultatet efter spelet', () => {
    const game: Game = { ...picked('skridskolopp'), ready: undefined, summary: 'scores' }
    expect(view(game, undefined, now).bana).toBe('skridskolopp')
  })
  it('andra minispel har ingen egen bana', () => {
    expect(view(picked('gissa-tiden'), undefined, now).bana).toBeUndefined()
  })
})
