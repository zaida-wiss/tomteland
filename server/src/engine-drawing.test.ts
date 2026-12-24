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

  // #504: rätt gissning ger ett nytt ord.
  const ready = () => {
    let game = play(started(), { type: 'drawstart', player: 'a' }, { now: 1000, online })!
    game = play(game, { type: 'drawready', player: 'a' }, { now: 1000, online })!
    return play(game, { type: 'stroke', player: 'a', stroke }, { now: 11000, online })!
  }
  const later = { now: 20000, online }

  it('Rätt ger ett poäng och ett nytt ord, tömmer teckningen och visar svaret på TV:n', () => {
    const before = ready()
    const word = before.drawing!.word
    const game = play(before, { type: 'drawright', player: 'a', nr: 1 }, later)!
    expect(view(game, undefined, 20000).drawing).toMatchObject({ stage: 'drawing', nr: 2, solved: 1, answer: word, strokes: [] })
    expect(game.drawing!.word).not.toBe(word)
    expect(view(game, 'a', 20000).drawing).toMatchObject({ word: game.drawing!.word })
    expect(JSON.stringify(view(game, undefined, 20000))).not.toContain(`"${game.drawing!.word}"`)
    expect(game.drawingWords).toEqual([word, game.drawing!.word])
  })

  it('ett dubbeltryck på Rätt räknas en gång, och bara ritaren kan trycka', () => {
    const before = ready()
    const game = play(before, { type: 'drawright', player: 'a', nr: 1 }, later)!
    expect(play(game, { type: 'drawright', player: 'a', nr: 1 }, later)).toBeUndefined()
    expect(play(before, { type: 'drawright', player: 'b', nr: 1 }, later)).toBeUndefined()
  })

  // Första trycket hinner ritas om på mobilen innan det andra, som då bär det nya numret.
  it('ett andra tryck strax efter ordbytet räknas inte, och rätt svar ligger kvar vid överhopp', () => {
    const before = ready()
    const word = before.drawing!.word
    const game = play(before, { type: 'drawright', player: 'a', nr: 1 }, later)!
    for (const type of ['drawright', 'drawskip'] as const) {
      expect(play(game, { type, player: 'a', nr: 2 }, { now: 20300, online })).toBeUndefined()
    }
    const skipped = play(game, { type: 'drawskip', player: 'a', nr: 2 }, { now: 21000, online })!
    expect(view(skipped, undefined, 21000).drawing).toMatchObject({ nr: 3, solved: 1, answer: word })
  })

  it('ritaren får hoppa över ett ord en gång per tur, utan poäng', () => {
    const before = ready()
    const word = before.drawing!.word
    const game = play(before, { type: 'drawskip', player: 'a', nr: 1 }, later)!
    expect(view(game, undefined, 20000).drawing).toMatchObject({ nr: 2, solved: 0, strokes: [] })
    expect(view(game, undefined, 20000).drawing).not.toHaveProperty('answer')
    expect(JSON.stringify(view(game, undefined, 20000))).not.toContain(`"${word}"`)
    expect(view(game, 'a', 20000).drawing).toMatchObject({ skipped: true })
    expect(play(game, { type: 'drawskip', player: 'a', nr: 2 }, later)).toBeUndefined()
    expect(play(before, { type: 'drawskip', player: 'b', nr: 1 }, later)).toBeUndefined()
  })

  it('efter tiden, under läsningen och under paus går det inte att trycka på Rätt eller hoppa över', () => {
    const before = ready()
    const reading = play(play(started(), { type: 'drawstart', player: 'a' }, later)!, { type: 'drawready', player: 'a' }, later)!
    const paused = play(before, { type: 'host', action: 'pause' }, later)!
    for (const type of ['drawright', 'drawskip'] as const) {
      expect(play(before, { type, player: 'a', nr: 1 }, { now: 131000, online })).toBeUndefined()
      expect(play(reading, { type, player: 'a', nr: 1 }, later)).toBeUndefined()
      expect(play(paused, { type, player: 'a', nr: 1 }, later)).toBeUndefined()
    }
  })

  it('när tiden är slut visar TV:n det ord som inte hanns med och hur många som klarades', () => {
    const solved = play(ready(), { type: 'drawright', player: 'a', nr: 1 }, later)!
    const game = play(solved, { type: 'timeout' }, { now: 131000, online })!
    expect(view(game, undefined, 131000).drawing).toMatchObject({ stage: 'finished', solved: 1, word: game.drawing!.word })
  })

  it('teckningens gräns gäller hela turen, även efter att pappret har tömts', () => {
    const many = { ...stroke, points: Array.from({ length: 500 }, () => [0.5, 0.5] as [number, number]) }
    let game = ready()
    for (let i = 0; i < 19; i++) game = play(game, { type: 'stroke', player: 'a', stroke: many }, later)!
    game = play(game, { type: 'drawright', player: 'a', nr: 1 }, later)!
    // 2 + 19 * 500 = 9502 punkter är använda.
    expect(view(game, 'a', 20000).drawing).toMatchObject({ spent: 9502 })
    expect(play(game, { type: 'stroke', player: 'a', stroke: many }, later)).toBeUndefined()
    expect(play(game, { type: 'stroke', player: 'a', stroke }, later)).toBeDefined()
  })
})

// #507: ångra tar bort senaste strecket, och börja om tömmer teckningen. Punkterna räknas kvar mot turens gräns.
describe('Rita-gissa: ångra och börja om', () => {
  const ready = () => {
    let game = play(started(), { type: 'drawstart', player: 'a' }, { now: 1000, online })!
    game = play(game, { type: 'drawready', player: 'a' }, { now: 1000, online })!
    return play(game, { type: 'stroke', player: 'a', stroke }, { now: 11000, online })!
  }
  const later = { now: 20000, online }
  const red = { ...stroke, color: 'rött', width: 7 }
  const second = () => play(ready(), { type: 'stroke', player: 'a', stroke: red }, later)!

  it('ångra tar bort det senaste strecket, och bara ritaren kan göra det på sitt eget ord under klockan', () => {
    const drawing = second()
    const undone = play(drawing, { type: 'undo', player: 'a', nr: 1 }, later)!
    expect(view(undone, undefined, 20000).drawing).toMatchObject({ strokes: [stroke], nr: 1 })
    expect(view(undone, 'a', 20000).drawing).toMatchObject({ spent: 2 })
    expect(play(drawing, { type: 'undo', player: 'b', nr: 1 }, later)).toBeUndefined()
    expect(play(drawing, { type: 'undo', player: 'a', nr: 2 }, later)).toBeUndefined()
    expect(play(drawing, { type: 'undo', player: 'a', nr: 1 }, { now: 131000, online })).toBeUndefined()
    expect(play(ready(), { type: 'undo', player: 'a', nr: 1 }, later)!.drawing!.strokes).toEqual([])
  })

  it('börja om tömmer teckningen, men ritaren har ändå inte fler punkter än turens gräns', () => {
    const cleared = play(second(), { type: 'clear', player: 'a', nr: 1 }, later)!
    expect(view(cleared, undefined, 20000).drawing).toMatchObject({ stage: 'drawing', nr: 1, strokes: [] })
    expect(view(cleared, 'a', 20000).drawing).toMatchObject({ spent: 4 })
    expect(play(second(), { type: 'clear', player: 'b', nr: 1 }, later)).toBeUndefined()
    expect(play(second(), { type: 'clear', player: 'a', nr: 2 }, later)).toBeUndefined()
  })

  it('en okänd färg eller tjocklek avvisas, och ett streck kan inte bli en ogiltig teckning', () => {
    const drawing = ready()
    expect(play(drawing, { type: 'stroke', player: 'a', stroke: { ...stroke, color: 'grön' } }, later)).toBeUndefined()
    expect(play(drawing, { type: 'stroke', player: 'a', stroke: { ...stroke, width: 99 } }, later)).toBeUndefined()
  })
})

// #733: klockan pausar när den som ritar tappar anslutningen, och fortsätter där den stod.
describe('Rita-gissa: frånkopplad ritare', () => {
  it('klockan står still medan ritaren är frånkopplad, och fortsätter från samma tid när hen är tillbaka', () => {
    let game = play(started(), { type: 'drawstart', player: 'a' }, { now: 1000, online })!
    game = play(game, { type: 'drawready', player: 'a' }, { now: 1000, online })!
    // Ritaren tappar anslutningen efter 3 sekunder av läsningen, och väntar i 40 sekunder.
    const away = ['b', 'c']
    game = play(game, { type: 'timeout' }, { now: 4000, online: away })!
    expect(view(game, 'b', 4000).drawing).toMatchObject({ stage: 'reading', remaining: 7000, away: true })
    expect(view(game, 'b', 44000).drawing).toMatchObject({ stage: 'reading', remaining: 7000, away: true })
    // Tillbaka: klockan går vidare från 7 sekunder kvar.
    game = play(game, { type: 'timeout' }, { now: 44000, online })!
    expect(view(game, 'b', 44000).drawing).toMatchObject({ remaining: 7000 })
    expect(view(game, 'b', 44000).drawing).not.toHaveProperty('away')
    expect(game.drawing!.deadline).toBe(51000)
  })

  it('en frånkopplad ritare kan inte skicka streck under klockan', () => {
    let game = play(started(), { type: 'drawstart', player: 'a' }, { now: 1000, online })!
    game = play(game, { type: 'drawready', player: 'a' }, { now: 1000, online })!
    game = play(game, { type: 'timeout' }, { now: 11000, online })!
    game = play(game, { type: 'timeout' }, { now: 20000, online: ['b', 'c'] })!
    expect(view(game, 'b', 20000).drawing).toMatchObject({ stage: 'drawing', remaining: 111000, away: true })
    expect(play(game, { type: 'stroke', player: 'a', stroke }, { now: 30000, online: ['b', 'c'] })).toBeUndefined()
  })
})

// #732: ett pågående streck syns på TV:n medan fingret rör sig. Det ersätts av det färdiga strecket.
describe('Rita-gissa: pågående streck', () => {
  const online3 = ['a', 'b', 'c']
  const at = { now: 20000, online: online3 }
  const drawingNow = () => {
    let game = play(started(), { type: 'drawstart', player: 'a' }, { now: 1000, online: online3 })!
    game = play(game, { type: 'drawready', player: 'a' }, { now: 1000, online: online3 })!
    return play(game, { type: 'timeout' }, { now: 11000, online: online3 })!
  }
  const partial = { ...stroke, points: [[0.1, 0.1], [0.5, 0.5]] as [number, number][] }

  it('TV:n ser det pågående strecket, och det ersätts när strecket är klart', () => {
    let game = play(drawingNow(), { type: 'strokelive', player: 'a', stroke: partial }, at)!
    expect(view(game, undefined, 20000).drawing).toMatchObject({ live: partial, strokes: [] })
    expect(view(game, 'b', 20000).drawing).toMatchObject({ live: partial })
    const longer = { ...partial, points: [...partial.points, [0.9, 0.2] as [number, number]] }
    game = play(game, { type: 'strokelive', player: 'a', stroke: longer }, at)!
    expect(view(game, undefined, 20000).drawing).toMatchObject({ live: longer })
    game = play(game, { type: 'stroke', player: 'a', stroke: longer }, at)!
    expect(view(game, undefined, 20000).drawing).toMatchObject({ strokes: [longer] })
    expect(view(game, undefined, 20000).drawing).not.toHaveProperty('live')
  })

  it('pågående streck följer serverns gränser, och bara ritaren kan skicka dem under klockan', () => {
    const drawing = drawingNow()
    const many = { ...stroke, points: Array.from({ length: 501 }, () => [0.5, 0.5] as [number, number]) }
    expect(play(drawing, { type: 'strokelive', player: 'a', stroke: many }, at)).toBeUndefined()
    expect(play(drawing, { type: 'strokelive', player: 'b', stroke: partial }, at)).toBeUndefined()
    expect(play(drawing, { type: 'strokelive', player: 'a', stroke: partial }, { now: 131000, online: online3 })).toBeUndefined()
    expect(play(drawing, { type: 'strokelive', player: 'a', stroke: { ...partial, color: 'grön' } }, at)).toBeUndefined()
  })

  it('ett pågående streck räknas mot turens gräns', () => {
    const many = { ...stroke, points: Array.from({ length: 500 }, () => [0.5, 0.5] as [number, number]) }
    let game = drawingNow()
    for (let i = 0; i < 19; i++) game = play(game, { type: 'stroke', player: 'a', stroke: many }, at)!
    // 19 * 500 = 9500 använda. Ett pågående streck på 500 punkter får precis plats, men inte ett streck till efter det.
    expect(play(game, { type: 'strokelive', player: 'a', stroke: many }, at)).toBeDefined()
    game = play(game, { type: 'stroke', player: 'a', stroke: many }, at)!
    expect(play(game, { type: 'strokelive', player: 'a', stroke: partial }, at)).toBeUndefined()
  })
})
