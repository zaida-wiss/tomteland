import { describe, expect, it } from 'vitest'
import { DRAWING_WORDS, drawingClip } from './drawingWords.js'
import { DRAWING_TIME, READING_TIME, drawingView, pickWord, readyTurn, startTurn, strokeTurn, tickTurn, pauseTurn, resumeTurn, leaveTurn, type Stroke } from './drawing.js'

// Testgräns: Rita-gissa som ren logik. pickWord() slumpar ett ord som inte använts tidigare i spelet.
describe('pickWord', () => {
  it('slumpar bland de 300 orden och ger aldrig ett ord som redan använts i spelet', () => {
    const used = DRAWING_WORDS.slice(0, 299)
    for (let i = 0; i < 50; i++) {
      expect(pickWord(used)).toBe(DRAWING_WORDS[299])
    }
  })

  it('ger inget ord när alla redan har använts', () => {
    expect(pickWord([...DRAWING_WORDS])).toBeUndefined()
  })

  it('kan slumpa vilket ord som helst, utan att fastna på ett', () => {
    const seen = new Set<string>()
    for (let i = 0; i < 2000; i++) seen.add(pickWord([], limit => i % limit)!)
    expect(seen.size).toBe(300)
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
  const turn = { drawer: 'a', word: 'Haj', stage: 'drawing' as const, deadline: 100000, strokes: [], nr: 1, solved: [], spent: 0 }
  const line = { points: [[0.1, 0.1]] as [number, number][], color: 'svart', width: 7 }

  it('sparar bara punkter, färg och tjocklek', () => {
    const next = strokeTurn(turn, 'a', { ...line, skrap: 'x'.repeat(1000) } as Stroke, 1000)!
    expect(next.strokes).toEqual([line])
  })

  it('avvisar en okänd färg och en orimlig tjocklek', () => {
    for (const bad of [{ color: 'x'.repeat(1000) }, { color: 'rosa' }, { width: 0 }, { width: 15 }, { width: NaN }, { width: Infinity }]) {
      expect(strokeTurn(turn, 'a', { ...line, ...bad }, 1000)).toBeUndefined()
    }
  })
})

// #509: bara ritaren får klippets namn, så att andra spelares vyer inte avslöjar ordet.
describe('ljudklippet i vyn', () => {
  it('ritaren får klippet för ordet efter Jag är redo, och andra får inget klipp', () => {
    const turn = { ...startTurn(drawer, [])!, stage: 'drawing' as const, deadline: 50000, nr: 1 }
    const clip = drawingClip(turnWord)
    expect(drawingView({ ...turn, word: turnWord }, drawer, 1000)).toMatchObject({ clip: drawingClip(turnWord) })
    expect(JSON.stringify(drawingView({ ...turn, word: turnWord }, 'Pelle', 1000))).not.toContain(clip!)
    expect(drawingView({ ...turn, word: turnWord, stage: 'waiting' }, drawer, 1000)).not.toHaveProperty('clip')
  })
})
