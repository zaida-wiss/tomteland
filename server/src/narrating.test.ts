import { expect, it } from 'vitest'
import { narration } from './narration.js'
import { newGame, play, view, type Game } from './engine.js'

// #583: mobilerna säger ”Titta på TV:n” bara medan berättaren pratar. TV:n säger till när klippet är slut.
const players = ['a', 'b']
const at = (now = 1000) => ({ now, online: players })
const run = (game: Game, command: Parameters<typeof play>[1], now?: number) => play(game, command, at(now))!
const started = () => run(newGame(), { type: 'start', players })

it('berättaren pratar tills TV:n säger att klippet är slut', () => {
  const game = started()
  expect(view(game, 'a').narrating).toBe(true)
  const told = run(game, { type: 'narrated', clip: 'berattare-intro' })
  expect(view(told, 'a')).not.toHaveProperty('narrating')
  // Texten finns kvar till detektivboken, även för den som ansluter igen.
  expect(view(told, 'a').narrationText).toContain('Välkomna till Tomteland')
})

it('ett besked om fel eller redan avslutat klipp ändrar ingenting', () => {
  const game = started()
  expect(play(game, { type: 'narrated', clip: 'berattare-minispel' }, at())).toBeUndefined()
  const told = run(game, { type: 'narrated', clip: 'berattare-intro' })
  expect(play(told, { type: 'narrated', clip: 'berattare-intro' }, at())).toBeUndefined()
})

it('samma klipp räknas på nytt när det spelas igen, till exempel vid nästa paus', () => {
  let game = run(started(), { type: 'host', action: 'pause' })
  expect(narration(game)).toBe('berattare-pausat')
  game = run(game, { type: 'narrated', clip: 'berattare-pausat' })
  expect(view(game, 'a')).not.toHaveProperty('narrating')
  game = run(game, { type: 'host', action: 'resume' })
  game = run(game, { type: 'host', action: 'pause' })
  expect(view(game, 'a').narrating).toBe(true)
})

it('är tyst när berättaren inte har något klipp', () => {
  expect(view(newGame(), 'a')).not.toHaveProperty('narrating')
})
