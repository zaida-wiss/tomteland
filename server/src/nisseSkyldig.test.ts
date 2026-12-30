import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { createMystery } from './mystery.js'
import { NISSAR } from './nisseTexter.js'
import { sampleCatalogue } from './story-blocks.js'

// Ägaren 2026-12-30 (#1217): det kan vara vilken som helst av de 30 nissarna i byn, inte bara spelarnas.
const alla = Array.from({ length: 30 }, (_, i) => 'N' + String(i + 1).padStart(2, '0'))
const players = ['a', 'b', 'c']

function run(game: Game, ...commands: Command[]) {
  for (const command of commands) {
    const next = play(game, command)
    expect(next, JSON.stringify(command)).toBeDefined()
    game = next!
  }
  return game
}

function reach(phase: Game['phase']): Game {
  let game = run(newGame(), { type: 'start', players })
  while (game.phase !== phase) game = run(game, ...players.map(player => ({ type: 'done', player }) as Command), { type: 'next', player: 'a' })
  return game
}

describe('alla 30 nissar (#1217)', () => {
  // Ägaren 2026-12-30 (#1275, #1265): lösningen är fast, och varje nisse är skyldig i ett av familjens 30 mysterier.
  it('var och en av de 30 är skyldig i ett mysterium', () => {
    const skyldiga = sampleCatalogue.packs.filter(pack => pack.tone === 'family' && pack.story !== 'murder' && pack.story !== 'kidnapping').map(pack => {
      const result = createMystery({ ...sampleCatalogue, packs: [pack] }, { tone: 'family', profiles: players.map(player => ({ player })) })
      if (!result.ok) throw new Error(result.rule)
      return result.mystery.solution.culprit
    })
    expect(skyldiga.sort()).toEqual(alla)
  })

  it('gissningen erbjuder alla 30, och vyn bär bild-id och namn för var och en', () => {
    const game = reach('round-7')
    const namn = alla.map(id => ({ id, name: NISSAR[id].namn }))
    for (const player of players) {
      expect(view(game, player).guess?.options.culprit).toEqual(alla)
      expect(view(game, player).nissar).toEqual(namn)
    }
    expect(view(game).nissar).toEqual(namn)
  })

  it('en nisse utan spelare går att gissa rätt på, och avslöjas för TV:n', () => {
    const base = reach('round-7')
    const mystery = base.mystery!
    const game = run({ ...base, mystery: { ...mystery, solution: { ...mystery.solution, culprit: 'N30' } } },
      { type: 'guess', player: 'b', ...mystery.solution, culprit: 'N30' })
    expect(game.winner).toBe('b')
    expect(view(game).reveal?.culprit).toBe('N30')
    expect(view(game, 'a').reveal).toBeUndefined()
  })

  it('vyn röjer inte vem som är skyldig', () => {
    const game = reach('round-7')
    const annan = { ...game, mystery: { ...game.mystery!, solution: { ...game.mystery!.solution, culprit: 'hemlig' } } }
    for (const player of [undefined, ...players]) expect(view(annan, player)).toEqual(view(game, player))
  })
})
