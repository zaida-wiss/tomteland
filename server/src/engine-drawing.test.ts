import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Game } from './engine.js'

// Testgräns: Rita-gissa i spelmotorn via play() och view(). Tiden kommer från context.now.
const online = ['a', 'b', 'c']
const stroke = { points: [[0.1, 0.1], [0.9, 0.9]] as [number, number][], color: 'svart', width: 2 }

function started(): Game {
  return play(newGame(), { type: 'start', players: online })!
}

describe('Rita-gissa i spelmotorn', () => {
  it('ritaren startar en tur, ser ordet efter Jag är redo, och strecken syns för alla utom ordet', () => {
    const context = { now: 1000, online }
    let game = play(started(), { type: 'drawstart', player: 'a' }, context)!
    const word = game.drawing!.word
    expect(view(game, 'a', 1000).drawing).toMatchObject({ stage: 'waiting' })
    expect(JSON.stringify(view(game, 'a', 1000).drawing)).not.toContain(word)

    game = play(game, { type: 'drawready', player: 'a' }, context)!
    expect(view(game, 'a', 1000).drawing).toMatchObject({ stage: 'reading', word })
    expect(JSON.stringify(view(game, 'b', 1000))).not.toContain(word)

    game = play(game, { type: 'stroke', player: 'a', stroke }, { now: 11000, online })!
    expect(view(game, undefined, 11000).drawing).toMatchObject({ stage: 'drawing', strokes: [stroke] })
    expect(JSON.stringify(view(game, undefined, 11000))).not.toContain(word)
  })

  it('bara ritaren kan trycka på Jag är redo eller skicka streck, och bara medan klockan går', () => {
    const context = { now: 1000, online }
    const waiting = play(started(), { type: 'drawstart', player: 'a' }, context)!
    expect(play(waiting, { type: 'drawready', player: 'b' }, context)).toBeUndefined()
    const reading = play(waiting, { type: 'drawready', player: 'a' }, context)!
    expect(play(reading, { type: 'stroke', player: 'a', stroke }, { now: 2000, online })).toBeUndefined()
    const drawing = play(reading, { type: 'stroke', player: 'a', stroke }, { now: 11000, online })!
    expect(drawing.drawing!.strokes).toHaveLength(1)
    expect(play(drawing, { type: 'stroke', player: 'b', stroke }, { now: 12000, online })).toBeUndefined()
    // Efter två minuter är klockan slut: strecket avvisas och turen är avslutad.
    expect(play(drawing, { type: 'stroke', player: 'a', stroke }, { now: 131000, online })).toBeUndefined()
    expect(play(drawing, { type: 'timeout' }, { now: 131000, online })!.drawing).toMatchObject({ stage: 'finished' })
  })

  it('en andra tur startas inte medan den första pågår, och ett ord kommer aldrig två gånger i spelet', () => {
    const context = { now: 1000, online }
    const first = play(started(), { type: 'drawstart', player: 'a' }, context)!
    expect(play(first, { type: 'drawstart', player: 'b' }, context)).toBeUndefined()
    const finished = { ...first, drawing: { ...first.drawing!, stage: 'finished' as const } }
    const second = play(finished, { type: 'drawstart', player: 'b' }, context)!
    expect(second.drawingWords).toHaveLength(2)
    expect(new Set(second.drawingWords).size).toBe(2)
  })

  it('pausen fryser klockan, och när spelet fortsätter går den vidare från samma tid', () => {
    const context = { now: 1000, online }
    let game = play(started(), { type: 'drawstart', player: 'a' }, context)!
    game = play(game, { type: 'drawready', player: 'a' }, context)!
    game = play(game, { type: 'host', action: 'pause' }, { now: 4000, online })!
    expect(view(game, 'a', 4000).drawing).toMatchObject({ stage: 'reading', remaining: 7000 })
    game = play(game, { type: 'host', action: 'resume' }, { now: 50000, online })!
    expect(view(game, 'a', 50000).drawing).toMatchObject({ stage: 'reading', remaining: 7000 })
  })

  it('när ritaren lämnar spelet avslutas turen och alla ser ordet', () => {
    const context = { now: 1000, online }
    let game = play(started(), { type: 'drawstart', player: 'a' }, context)!
    game = play(game, { type: 'drawready', player: 'a' }, context)!
    const word = game.drawing!.word
    game = play(game, { type: 'leave', player: 'a' }, { now: 2000, online })!
    expect(view(game, 'b', 2000).drawing).toMatchObject({ stage: 'finished', word })
  })
})
