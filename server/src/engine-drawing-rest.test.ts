import { describe, expect, it } from 'vitest'
// @ts-expect-error skriptet saknar typer
import { ritaGissaKlipp } from '../../scripts/rita-gissa-ord.mjs'
import { wordClip } from './drawing.js'
import { DRAWING_WORDS } from './drawingWords.js'
import { newGame, view, type Game } from './engine.js'
import { play } from './testPlay.js'

// Testgräns: Rita-gissas verktyg (#507), ljudknapp (#509), paus vid tappad anslutning (#733),
// via play() och view(). Tiden och vilka som är anslutna kommer från context.
function room(players: string[]) {
  let now = 1000
  let online = players
  const context = () => ({ now, online })
  let game: Game = play(newGame(), { type: 'start', players })!
  game = play(game, { type: 'drawstart', player: players[0]! }, context())!
  const run = (command: Parameters<typeof play>[1]) => {
    const next = play(game, command, context())
    if (next) game = next
    return !!next
  }
  const wait = (ms: number) => { now += ms; run({ type: 'timeout' }) }
  const connect = (list: string[]) => { online = list; run({ type: 'sync' }) }
  const drawer = () => game.drawing![0]!.drawer
  const seen = (player?: string) => view(game, player, now, undefined, online).drawing!
  const begin = () => { run({ type: 'drawready', player: drawer() }); wait(10000) }
  const stroke = (x = 0.1) => run({ type: 'stroke', player: drawer(), stroke: { points: [[x, x]], color: 'svart', width: 7 } })
  return { get game() { return game }, run, wait, connect, drawer, seen, begin, stroke }
}

describe('ångra och börja om (#507)', () => {
  const two = () => { const r = room(['a', 'b']); r.begin(); r.stroke(0.1); r.stroke(0.2); return r }
  const nr = (r: ReturnType<typeof two>) => r.game.drawing![0]!.nr

  it('Ångra tar bort senaste strecket, Börja om tömmer teckningen, och alla ser det', () => {
    const r = two()
    expect(r.run({ type: 'drawundo', player: r.drawer(), nr: nr(r) })).toBe(true)
    expect(r.seen().strokes.map(s => s.points[0]![0])).toEqual([0.1])
    r.stroke(0.3)
    expect(r.run({ type: 'drawclear', player: r.drawer(), nr: nr(r) })).toBe(true)
    expect(r.seen().strokes).toEqual([])
    // Inget kvar att ta bort.
    expect(r.run({ type: 'drawundo', player: r.drawer(), nr: nr(r) })).toBe(false)
    expect(r.run({ type: 'drawclear', player: r.drawer(), nr: nr(r) })).toBe(false)
  })

  it('borttagna punkter räknas inte mot turens gräns (beslut 2026-12-24)', () => {
    const r = two()
    r.run({ type: 'drawundo', player: r.drawer(), nr: nr(r) })
    r.run({ type: 'drawclear', player: r.drawer(), nr: nr(r) })
    expect(r.game.drawing![0]!.spent).toBe(0)
  })

  it('bara ritaren, för sitt ord och medan klockan går', () => {
    const r = two()
    const other = r.drawer() === 'a' ? 'b' : 'a'
    for (const type of ['drawundo', 'drawclear'] as const) {
      expect(r.run({ type, player: other, nr: nr(r) })).toBe(false)
      expect(r.run({ type, player: r.drawer(), nr: nr(r) + 1 })).toBe(false)
    }
    r.run({ type: 'pause', player: r.drawer() })
    expect(r.run({ type: 'drawundo', player: r.drawer(), nr: nr(r) })).toBe(false)
  })
})

describe('ljudknappen (#509)', () => {
  it('klippets namn följer ordlistans numrering', () => {
    const clips = ritaGissaKlipp() as { id: string, text: string }[]
    expect(DRAWING_WORDS.map(word => wordClip(word))).toEqual(DRAWING_WORDS.map(word => clips.find(c => c.text === word)!.id))
  })

  it('bara den som ritar får klippets namn, och bara medan turen pågår', () => {
    const r = room(['a', 'b'])
    const drawer = r.drawer()
    const other = drawer === 'a' ? 'b' : 'a'
    expect(r.seen(drawer).clip).toBeUndefined()
    r.begin()
    expect(r.seen(drawer).clip).toBe(wordClip(r.game.drawing![0]!.word))
    for (const player of [other, undefined]) expect(r.seen(player).clip).toBeUndefined()
    r.wait(120000)
    for (const player of [drawer, other, undefined]) expect(r.seen(player).clip).toBeUndefined()
  })
})

describe('ritaren tappar anslutningen (#733)', () => {
  const players = ['a', 'b', 'c', 'd']
  const without = (p: string) => players.filter(q => q !== p)

  it('klockan står stilla och fortsätter vid återanslutning', () => {
    const r = room(players)
    r.begin()
    r.wait(20000)
    r.connect(without(r.drawer()))
    expect(r.seen()).toMatchObject({ stage: 'drawing', away: true, remaining: 100000 })
    r.wait(500000)
    expect(r.seen()).toMatchObject({ stage: 'drawing', remaining: 100000 })
    r.connect(players)
    expect(r.seen().away).toBeUndefined()
    r.wait(99999)
    expect(r.seen().stage).toBe('drawing')
    r.wait(1)
    expect(r.seen().stage).toBe('finished')
  })

  it('även under läsningen, och TV:ns hoppa över går att använda', () => {
    const r = room(players)
    r.run({ type: 'drawready', player: r.drawer() })
    r.connect(without(r.drawer()))
    r.wait(60000)
    expect(r.seen()).toMatchObject({ stage: 'reading', away: true })
    expect(r.run({ type: 'host', action: 'skip' })).toBe(true)
    expect(r.seen().stage).toBe('finished')
  })

  it('en gissare som kopplar från stoppar inte klockan, och pausen mellan turerna går vidare', () => {
    const r = room(players)
    r.begin()
    const guesser = without(r.drawer())[0]!
    r.connect(without(guesser))
    expect(r.seen().away).toBeUndefined()
    r.wait(120000)
    expect(r.seen().stage).toBe('finished')
    r.connect(without(r.drawer()))
    r.wait(10000)
    expect(r.seen().stage).toBe('waiting')
  })
})
