import { expect, it } from 'vitest'
import { newGame, play, view, WAIT_TIME, type Game } from './engine.js'

// Ägaren 2026-12-28 (#1117): samtal ringer bara i detektivstugan. Testgräns: spelmotorns play() och view().
const players = ['a', 'b', 'c']
const at = (now: number) => ({ now, online: players })
const skip = (game: Game) => play(game, { type: 'host', action: 'skip' }, at(1000))!
const ready = (game: Game) => players.reduce((g, player) => play(g, { type: 'ready', phase: g.phase, player }, at(1000))!, game)
// Från redo-steget: minispelet, utfallet och resultatlistan hoppas över, så att stugan öppnar.
const toCabin = (game: Game) => skip(skip(skip(ready(game))))
const leave = (game: Game) => {
  let left = skip(game)
  for (const player of players) left = play(left, { type: 'done', player }, at(1000))!
  return play(left, { type: 'next', player: 'a' }, at(1000))!
}
function cabin(): Game {
  let game = play(newGame(), { type: 'start', players })!
  game = play(game, { type: 'host', action: 'introdone' }, at(1000))!
  return { ...toCabin(skip(skip(skip(game)))), coins: { a: 200 }, tips: [] }
}
const bought = () => play(cabin(), { type: 'call', player: 'a', villager: 'N05' }, at(2000))!

it('ett köpt samtal ringer i stugan', () => {
  expect(view(bought(), 'a', 2000).call?.active?.villager).toBe('N05')
  expect(view(bought(), 'a', 2000).call?.queued).toBeUndefined()
})

it('utanför stugan ringer det inte, utan väntar till nästa stuga', () => {
  const left = leave(bought())
  expect(left.phase).toBe('round-3')
  expect(view(left, 'a', 2000).call).toMatchObject({ queued: true, open: false })
  expect(view(left, 'a', 2000).call?.active).toBeUndefined()
  const next = toCabin(left)
  expect(view(next, 'a', 1000).call?.active?.villager).toBe('N05')
  // Ett nytt köp får inte skriva över det som väntar.
  expect(play(next, { type: 'call', player: 'a', villager: 'N06' }, at(1000))).toBeUndefined()
  const done = play(next, { type: 'hangup', player: 'a' }, at(1000))!
  expect(view(done, 'a', 1000).call).toMatchObject({ open: true })
})

it('ett anonymt tips ringer aldrig utanför stugan, men i nästa', () => {
  const dealt = { ...cabin(), tips: [{ player: 'a', phase: 'round-2' as const, rings: 1, text: 0 }] }
  expect(view(dealt, 'a', 1000 + WAIT_TIME).tip?.id).toBe('round-2')
  const left = leave(dealt)
  expect(view(left, 'a', 2000).tip).toBeUndefined()
  expect(view(toCabin(left), 'a', 1000).tip?.id).toBe('round-2')
})
