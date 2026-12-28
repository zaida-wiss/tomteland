import { describe, expect, test } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { drawPlaces } from './playOrder.js'

// Publikt gränssnitt som testas: platsordningen (#1116) lottas vid start och vyn visar bara den aktuella platsen.
const places = ['gamla biblioteket', 'skogsstigen', 'verkstaden', 'frusna sjön', 'kyrkan', 'bastun',
  'pepparkaksbageriet', 'stallet', 'julpostkontoret']
const run = (game: Game, command: Command) => play(game, command, { now: 0, online: ['a', 'b'] })!
const start = () => run(newGame(), { type: 'start', players: ['a', 'b'] })
const at = (game: Game, round: number): Game => ({ ...game, phase: `round-${round}` as Game['phase'] })

describe('platsordningen', () => {
  test('alla nio platser en gång var, i lottad ordning', () => {
    expect(drawPlaces(places, () => 0)).toEqual(places)
    expect(drawPlaces(places, size => size - 1)).toEqual([...places].reverse())
  })

  test('låses vid start, utan torget', () => {
    expect([...start().places!].sort()).toEqual([...places].sort())
  })

  test('varje runda visar sin plats för TV och mobil, aldrig kommande', () => {
    const game = start()
    for (let round = 2; round <= 10; round++) {
      for (const seen of [view(at(game, round)), view(at(game, round), 'a')]) {
        expect(seen.place).toBe(game.places![round - 2])
        expect(seen).not.toHaveProperty('places')
      }
    }
  })

  test('lösningens plats styr inte vad som visas', () => {
    const game = at(start(), 2)
    for (const place of places) {
      const mystery = { ...game.mystery!, solution: { ...game.mystery!.solution, place } }
      expect(view({ ...game, mystery }).place).toBe(game.places![0])
    }
  })

  test('ingen plats före första rundan, i finalen eller i bara minispel', () => {
    const game = start()
    expect(view(game).place).toBeUndefined()
    expect(view({ ...game, phase: 'final' }).place).toBeUndefined()
    expect(view(run(newGame(), { type: 'start', players: ['a', 'b'], mode: 'mini' })).place).toBeUndefined()
  })
})
