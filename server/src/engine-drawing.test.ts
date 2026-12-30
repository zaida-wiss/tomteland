import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Game } from './engine.js'

// Testgräns: Rita-gissa i spelmotorn via play() och view(). Tiden kommer från context.now.
const online = ['a', 'b', 'c']
const stroke = { points: [[0.1, 0.1], [0.9, 0.9]] as [number, number][], color: 'svart', width: 2 }

function started(): Game {
  return play(newGame(), { type: 'start', players: online })!
}

// Byter ordet mot ett påhittat, så att en läcka går att skilja från vanlig text: ordet "Tomte" finns också i "Tomteland" (#867).
const SECRET = 'HEMLIGTORD'
const secret = (game: Game): Game => ({ ...game, drawing: [{ ...game.drawing![0]!, word: SECRET, cards: {} }], drawingWords: [SECRET] })

describe('Rita-gissa i spelmotorn', () => {
  it('ritaren startar en tur, ser ordet efter Jag är redo, och strecken syns för alla utom ordet', () => {
    const context = { now: 1000, online }
    let game = play(started(), { type: 'drawstart', player: 'a' }, context)!
    const word = game.drawing![0]!.word
    expect(view(game, 'a', 1000).drawing).toMatchObject({ stage: 'waiting' })
    expect(JSON.stringify(view(secret(game), 'a', 1000))).not.toContain(SECRET)

    game = play(game, { type: 'drawready', player: 'a' }, context)!
    expect(view(game, 'a', 1000).drawing).toMatchObject({ stage: 'reading', word })
    expect(JSON.stringify(view(secret(game), 'b', 1000))).not.toContain(SECRET)

    game = play(game, { type: 'stroke', player: 'a', stroke }, { now: 11000, online })!
    expect(view(game, undefined, 11000).drawing).toMatchObject({ stage: 'drawing', strokes: [stroke] })
    expect(JSON.stringify(view(secret(game), undefined, 11000))).not.toContain(SECRET)
  })

  it('bara ritaren kan trycka på Jag är redo eller skicka streck, och bara medan klockan går', () => {
    const context = { now: 1000, online }
    const waiting = play(started(), { type: 'drawstart', player: 'a' }, context)!
    expect(play(waiting, { type: 'drawready', player: 'b' }, context)).toBeUndefined()
    const reading = play(waiting, { type: 'drawready', player: 'a' }, context)!
    expect(play(reading, { type: 'stroke', player: 'a', stroke }, { now: 2000, online })).toBeUndefined()
    const drawing = play(reading, { type: 'stroke', player: 'a', stroke }, { now: 11000, online })!
    expect(drawing.drawing![0]!.strokes).toHaveLength(1)
    expect(play(drawing, { type: 'stroke', player: 'b', stroke }, { now: 12000, online })).toBeUndefined()
    // Efter två minuter är klockan slut: strecket avvisas och turen är avslutad.
    expect(play(drawing, { type: 'stroke', player: 'a', stroke }, { now: 131000, online })).toBeUndefined()
    expect(play(drawing, { type: 'timeout' }, { now: 131000, online })!.drawing![0]).toMatchObject({ stage: 'finished' })
  })

  it('en andra tur startas inte medan spelet pågår', () => {
    const context = { now: 1000, online }
    const first = play(started(), { type: 'drawstart', player: 'a' }, context)!
    expect(play(first, { type: 'drawstart', player: 'b' }, context)).toBeUndefined()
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
    const word = game.drawing![0]!.word
    game = play(game, { type: 'leave', player: 'a' }, { now: 2000, online })!
    expect(view(game, 'b', 2000).drawing).toMatchObject({ stage: 'finished', word })
  })

  const ready = () => {
    let game = play(started(), { type: 'drawstart', player: 'a' }, { now: 1000, online })!
    game = play(game, { type: 'drawready', player: 'a' }, { now: 1000, online })!
    return play(game, { type: 'stroke', player: 'a', stroke }, { now: 11000, online })!
  }
  const later = { now: 20000, online }

  it('ritaren får byta ord en gång per tur: teckningen töms och ordet syns inte för andra', () => {
    // Påhittat ord (#1243): flera riktiga ord, till exempel Gran och Ljus, är också nissenamn i TV:ns vy.
    const before = secret(ready())
    const word = before.drawing![0]!.word
    const game = play(before, { type: 'drawskip', player: 'a', nr: 1 }, later)!
    expect(view(game, undefined, 20000).drawing).toMatchObject({ nr: 2, strokes: [] })
    expect(JSON.stringify(view(game, undefined, 20000))).not.toContain(`"${word}"`)
    expect(view(game, 'a', 20000).drawing).toMatchObject({ skipped: true })
    expect(game.drawingWords).toEqual([word, game.drawing![0]!.word])
    expect(play(game, { type: 'drawskip', player: 'a', nr: 2 }, later)).toBeUndefined()
    expect(play(before, { type: 'drawskip', player: 'b', nr: 1 }, later)).toBeUndefined()
  })

  it('efter tiden, under läsningen och under paus går det inte att byta ord', () => {
    const before = ready()
    const reading = play(play(started(), { type: 'drawstart', player: 'a' }, later)!, { type: 'drawready', player: 'a' }, later)!
    const paused = play(before, { type: 'host', action: 'pause' }, later)!
    expect(play(before, { type: 'drawskip', player: 'a', nr: 1 }, { now: 131000, online })).toBeUndefined()
    expect(play(reading, { type: 'drawskip', player: 'a', nr: 1 }, later)).toBeUndefined()
    expect(play(paused, { type: 'drawskip', player: 'a', nr: 1 }, later)).toBeUndefined()
  })

  it('när tiden är slut visar TV:n ordet', () => {
    const game = play(ready(), { type: 'timeout' }, { now: 131000, online })!
    expect(view(game, undefined, 131000).drawing).toMatchObject({ stage: 'finished', word: game.drawing![0]!.word })
  })

  it('teckningens gräns gäller hela turen, även efter att pappret har tömts', () => {
    const many = { ...stroke, points: Array.from({ length: 500 }, () => [0.5, 0.5] as [number, number]) }
    let game = ready()
    for (let i = 0; i < 19; i++) game = play(game, { type: 'stroke', player: 'a', stroke: many }, later)!
    game = play(game, { type: 'drawskip', player: 'a', nr: 1 }, later)!
    // 2 + 19 * 500 = 9502 punkter är använda.
    expect(view(game, 'a', 20000).drawing).toMatchObject({ spent: 9502 })
    expect(play(game, { type: 'stroke', player: 'a', stroke: many }, later)).toBeUndefined()
    expect(play(game, { type: 'stroke', player: 'a', stroke }, later)).toBeDefined()
  })
})
