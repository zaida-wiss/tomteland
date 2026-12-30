import { describe, expect, it } from 'vitest'
import { DRAWING_WORDS } from './drawingWords.js'
import { readdirSync, existsSync } from 'node:fs'
import { PICTURED } from './drawingPictures.js'
import { DRAWING_TIME, READING_TIME, cardId, guessDrawing, wordPool, drawingView, pickWord, readyTurn, startTurn, strokeTurn, tickTurn, pauseTurn, resumeTurn, leaveTurn, type Stroke } from './drawing.js'

// Testgräns: Rita-gissa som ren logik. pickWord() slumpar ett ord som inte använts tidigare i spelet.
describe('pickWord', () => {
  // #1046: med tillräckligt många bilder slumpas bara ord med bild.
  it('slumpar bland orden med bild och ger aldrig ett ord som redan använts i spelet', () => {
    const pool = wordPool(PICTURED)
    for (let i = 0; i < 50; i++) {
      expect(pickWord(pool.slice(0, -1))).toBe(pool.at(-1))
    }
  })

  it('ger inget ord när alla redan har använts', () => {
    expect(pickWord([...DRAWING_WORDS])).toBeUndefined()
  })

  it('kan slumpa vilket ord som helst, utan att fastna på ett', () => {
    const seen = new Set<string>()
    for (let i = 0; i < 2000; i++) seen.add(pickWord([], limit => i % limit)!)
    expect(seen.size).toBe(wordPool(PICTURED).length)
  })
})

const drawer = 'Tova'
const guessers = ['Pelle', 'Lisa']
const turnWord = 'Katt'
const draw = () => 0

describe('en tur', () => {
  it('startar i väntläge, och först när ritaren trycker på Jag är redo börjar 10 sekunders läsning, sedan två minuters klocka', () => {
    const waiting = startTurn(drawer, [], draw)!
    expect(waiting.stage).toBe('waiting')
    const reading = readyTurn(waiting, drawer, 1000)!
    expect(reading).toMatchObject({ stage: 'reading', deadline: 11000 })
    // Ingen annan än ritaren kan trycka på Jag är redo.
    expect(readyTurn(waiting, guessers[0], 1000)).toBeUndefined()
    // Efter läsningen går klockan i två minuter.
    const drawing = tickTurn(reading, 11000)
    expect(drawing).toMatchObject({ stage: 'drawing', deadline: 131000 })
    expect(tickTurn(drawing, 130999).stage).toBe('drawing')
    expect(tickTurn(drawing, 131000).stage).toBe('finished')
  })
})

describe('vyn', () => {
  it('visar ordet bara för ritaren, och aldrig för andra medan turen pågår', () => {
    const reading = readyTurn(startTurn(drawer, [], draw)!, drawer, 0)!
    const drawing = tickTurn(reading, READING_TIME)
    expect(drawingView(drawing, drawer, READING_TIME)).toMatchObject({ word: turnWord })
    for (const guesser of guessers) {
      expect(JSON.stringify(drawingView(drawing, guesser, READING_TIME))).not.toContain(turnWord)
    }
    expect(JSON.stringify(drawingView(drawing, undefined, READING_TIME))).not.toContain(turnWord)
  })

  it('säger till ritaren att hen är ritaren, även före ”Jag är redo”, men inte någon annan', () => {
    const waiting = startTurn(drawer, [], draw)!
    expect(drawingView(waiting, drawer, 0)).toMatchObject({ drawer: true })
    expect(drawingView(waiting, guessers[0], 0).drawer).toBeUndefined()
  })

  it('visar inte ordet för ritaren före ”Jag är redo”', () => {
    const waiting = startTurn(drawer, [], draw)!
    expect(drawingView(waiting, drawer, 0).word).toBeUndefined()
  })
})

describe('när tiden är slut', () => {
  it('visar TV:n och alla andra ordet', () => {
    const finished = tickTurn(tickTurn(readyTurn(startTurn(drawer, [], draw)!, drawer, 0)!, READING_TIME), READING_TIME + DRAWING_TIME)
    expect(finished.stage).toBe('finished')
    for (const player of [...guessers, undefined]) {
      expect(drawingView(finished, player, 0)).toMatchObject({ word: turnWord })
    }
  })
})

describe('streck', () => {
  const line: Stroke = { points: [[0, 0], [0.5, 1], [1, 0.25]], color: 'svart', width: 2 }
  const drawing = tickTurn(readyTurn(startTurn(drawer, [], draw)!, drawer, 0)!, READING_TIME)

  it('tar emot ritarens streck medan klockan går och visar dem för alla', () => {
    const after = strokeTurn(drawing, drawer, line, READING_TIME)!
    expect(drawingView(after, guessers[0], READING_TIME).strokes).toEqual([line])
  })

  it('avvisar streck från andra, under läsningen, och efter att tiden tagit slut', () => {
    expect(strokeTurn(drawing, guessers[0], line, READING_TIME)).toBeUndefined()
    const reading = readyTurn(startTurn(drawer, [], draw)!, drawer, 0)!
    expect(strokeTurn(reading, drawer, line, 1000)).toBeUndefined()
    const finished = tickTurn(drawing, READING_TIME + DRAWING_TIME)
    expect(strokeTurn(finished, drawer, line, READING_TIME + DRAWING_TIME)).toBeUndefined()
  })

  it('tar emot ett streck med högst 500 punkter, men inte fler', () => {
    const points = (count: number) => Array.from({ length: count }, (_, i) => [i / count, 0.5] as [number, number])
    expect(strokeTurn(drawing, drawer, { ...line, points: points(500) }, READING_TIME)).toBeDefined()
    expect(strokeTurn(drawing, drawer, { ...line, points: points(501) }, READING_TIME)).toBeUndefined()
  })

  it('tar emot punkter så länge turen totalt har högst 10 000 punkter', () => {
    const points = (count: number) => Array.from({ length: count }, () => [0.5, 0.5] as [number, number])
    const full = { ...drawing, strokes: Array.from({ length: 19 }, () => ({ ...line, points: points(500) })) }
    expect(strokeTurn(full, drawer, { ...line, points: points(500) }, READING_TIME)?.strokes).toHaveLength(20)
    const atLimit = { ...drawing, strokes: Array.from({ length: 20 }, () => ({ ...line, points: points(500) })) }
    expect(strokeTurn(atLimit, drawer, { ...line, points: points(1) }, READING_TIME)).toBeUndefined()
    expect(strokeTurn(full, drawer, { ...line, points: points(501) }, READING_TIME)).toBeUndefined()
  })

  it('avvisar punkter utanför 0 till 1 och punkter som inte är tal', () => {
    for (const points of [[[-0.1, 0]], [[0, 1.01]], [[NaN, 0.5]], [[0.5, Infinity]], [[0.5]], []]) {
      expect(strokeTurn(drawing, drawer, { ...line, points: points as [number, number][] }, READING_TIME)).toBeUndefined()
    }
  })
})

describe('paus och avbrott', () => {
  const first: Stroke = { points: [[0.1, 0.1], [0.2, 0.2]], color: 'rött', width: 1 }

  it('pausen fryser klockan, och efter pausen fortsätter den från samma tid', () => {
    const drawing = tickTurn(readyTurn(startTurn(drawer, [], draw)!, drawer, 0)!, READING_TIME)
    const paused = pauseTurn(drawing, 50000)
    expect(drawingView(paused, drawer, 50000).remaining).toBe(80000)
    expect(tickTurn(paused, 500000).stage).toBe('drawing')
    expect(strokeTurn(paused, drawer, first, 50000)).toBeUndefined()
    const resumed = resumeTurn(paused, 300000)
    expect(drawingView(resumed, drawer, 300000).remaining).toBe(80000)
    expect(tickTurn(resumed, 379999).stage).toBe('drawing')
    expect(tickTurn(resumed, 380000).stage).toBe('finished')
  })

  it('pausen under läsningen fryser även den', () => {
    const reading = readyTurn(startTurn(drawer, [], draw)!, drawer, 0)!
    const paused = pauseTurn(reading, 4000)
    expect(tickTurn(paused, 60000).stage).toBe('reading')
    const resumed = resumeTurn(paused, 60000)
    expect(tickTurn(resumed, 65999).stage).toBe('reading')
    expect(tickTurn(resumed, 66000).stage).toBe('drawing')
  })

  it('streck som redan ritats finns kvar när spelaren återansluter', () => {
    const drawing = strokeTurn(tickTurn(readyTurn(startTurn(drawer, [], draw)!, drawer, 0)!, READING_TIME)!, drawer, first, READING_TIME)!
    const back = resumeTurn(pauseTurn(drawing, 20000), 90000)
    expect(drawingView(back, guessers[0], 90000).strokes).toEqual([first])
  })

  it('när ritaren lämnar spelet avslutas turen, men när en gissare lämnar fortsätter den', () => {
    const drawing = tickTurn(readyTurn(startTurn(drawer, [], draw)!, drawer, 0)!, READING_TIME)
    expect(leaveTurn(drawing, guessers[0]).stage).toBe('drawing')
    expect(leaveTurn(drawing, drawer)).toMatchObject({ stage: 'finished' })
  })
})

describe('Rita-gissa: strecket tar bara med det som behövs', () => {
  const turn = { drawer: 'a', word: 'Haj', stage: 'drawing' as const, deadline: 100000, strokes: [], nr: 1, cards: {}, correct: [], spent: 0 }
  const line = { points: [[0.1, 0.1]] as [number, number][], color: 'svart', width: 7 }

  it('sparar bara punkter, färg och tjocklek', () => {
    const next = strokeTurn(turn, 'a', { ...line, skrap: 'x'.repeat(1000) } as Stroke, 1000)!
    expect(next.strokes).toEqual([line])
  })

  // Ägaren 2026-12-28: alla färger som finns i ritbilderna.
  it('godtar alla pennans färger', () => {
    for (const color of ['svart', 'rött', 'orange', 'gult', 'ljusgrönt', 'grönt', 'ljusblått', 'blått', 'lila', 'rosa', 'brunt', 'ljusbrunt', 'beige', 'grått', 'vitt']) {
      expect(strokeTurn(turn, 'a', { ...line, color }, 1000)?.strokes.at(-1)?.color).toBe(color)
    }
  })

  it('avvisar en okänd färg och en orimlig tjocklek', () => {
    for (const bad of [{ color: 'x'.repeat(1000) }, { color: 'turkos' }, { width: 0 }, { width: 15 }, { width: NaN }, { width: Infinity }]) {
      expect(strokeTurn(turn, 'a', { ...line, ...bad }, 1000)).toBeUndefined()
    }
  })
})

// Ägaren 2026-12-27: orden får bilder, och man gissar genom att trycka på bilden.
describe('ord och bilder', () => {
  it('listan över bilder stämmer med filerna i web/public/rita', () => {
    const dir = new URL('../../web/public/rita/', import.meta.url)
    const files = existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith('.webp')).map(f => f.slice(0, -5)) : []
    expect([...PICTURED].sort()).toEqual(files.sort())
  })

  it('slumpar bara bland ord med bild när det finns minst 50, annars bland alla', () => {
    const many = DRAWING_WORDS.slice(0, 50).map(cardId)
    expect(wordPool(many)).toEqual(DRAWING_WORDS.slice(0, 50))
    expect(wordPool(many.slice(0, 49))).toHaveLength(316)
    expect(cardId('Katt')).toBe('vardag-1')
    expect(cardId('Tomte')).toBe('jul-1')
    // De 16 nya vardagsorden (#1291) kommer efter de gamla, och julordens nummer är oförändrade.
    expect([cardId('Skattkista'), cardId('Apelsin'), cardId('Fjäder'), cardId('Kakburk')]).toEqual(['vardag-200', 'vardag-201', 'vardag-216', 'jul-100'])
  })
})

describe('gissa på bilden', () => {
  const start = () => tickTurn(readyTurn(startTurn(drawer, [], draw, guessers, ['Lisa'])!, drawer, 0)!, READING_TIME)
  const right = 'vardag-1'
  const wrong = () => start().cards.Pelle!.find(id => id !== right)!

  // Ägaren 2026-12-30 (#1290): vuxna får 50 alternativ och barn 25 (förut 40 och 20).
  it('varje gissare får det rätta kortet bland 50, barn bland 25, utan dubbletter', () => {
    const turn = start()
    for (const [who, count] of [['Pelle', 50], ['Lisa', 25]] as const) {
      expect(new Set(turn.cards[who]).size).toBe(count)
      expect(turn.cards[who]).toContain(right)
    }
    expect(turn.cards[drawer]).toBeUndefined()
    const view = drawingView(turn, 'Pelle', READING_TIME)
    expect(view.cards).toHaveLength(50)
    expect(view.cards!.find(c => c.id === right)).toMatchObject({ text: turnWord, clip: 'rita-vardag-1' })
    expect(view.word).toBeUndefined()
    expect(drawingView(turn, drawer, READING_TIME).cards).toBeUndefined()
    expect(drawingView(turn, undefined, READING_TIME).cards).toBeUndefined()
  })

  it('korten visas inte före klockan', () => {
    const reading = readyTurn(startTurn(drawer, [], draw, guessers)!, drawer, 0)!
    expect(drawingView(reading, 'Pelle', 0).cards).toBeUndefined()
    expect(guessDrawing(reading, 'Pelle', right, 0)).toBeUndefined()
  })

  it('rätt kort ger rätt, och korten försvinner för den spelaren', () => {
    const turn = guessDrawing(start(), 'Pelle', right, READING_TIME)!
    expect(turn.correct).toEqual(['Pelle'])
    expect(drawingView(turn, 'Pelle', READING_TIME)).toMatchObject({ solved: true })
    expect(drawingView(turn, 'Pelle', READING_TIME).cards).toBeUndefined()
    expect(guessDrawing(turn, 'Pelle', right, READING_TIME)).toBeUndefined()
  })

  it('fel kort låser spelaren i 10 sekunder', () => {
    const locked = guessDrawing(start(), 'Pelle', wrong(), READING_TIME)!
    expect(drawingView(locked, 'Pelle', READING_TIME).lock).toMatchObject({ ms: 10000 })
    expect(guessDrawing(locked, 'Pelle', right, READING_TIME + 9999)).toBeUndefined()
    expect(guessDrawing(locked, 'Pelle', right, READING_TIME + 10000)!.correct).toEqual(['Pelle'])
  })

  it('ritaren, kort utanför handen, paus och slut tid avvisas', () => {
    const turn = start()
    expect(guessDrawing(turn, drawer, right, READING_TIME)).toBeUndefined()
    expect(guessDrawing(turn, 'Pelle', 'jul-100', READING_TIME)).toBeUndefined()
    expect(guessDrawing(pauseTurn(turn, READING_TIME), 'Pelle', right, READING_TIME)).toBeUndefined()
    expect(guessDrawing(turn, 'Pelle', right, READING_TIME + DRAWING_TIME)).toBeUndefined()
  })
})
