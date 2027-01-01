import { describe, expect, it } from 'vitest'
import { newGame, view, type Game } from './engine.js'
import { play } from './testPlay.js'
import { cardId } from './drawing.js'

// Testgräns: Rita-gissa (ägaren 2026-12-27) via play() och view(). Tiden kommer från context.now.
const six = ['a', 'b', 'c', 'd', 'e', 'f']

function match(players = six, short?: true) {
  let now = 1000
  let online = players
  const context = () => ({ now, online })
  let game: Game = play(newGame(), { type: 'start', players })!
  game = play({ ...game, ...short && { short } }, { type: 'drawstart', player: players[0]! }, context())!
  const run = (command: Parameters<typeof play>[1]) => {
    const next = play(game, command, context())
    if (next) game = next
    return !!next
  }
  const wait = (ms: number) => { now += ms; run({ type: 'timeout' }) }
  const connect = (list: string[]) => { online = list; run({ type: 'sync' }) }
  const turn = (team = 0) => game.drawing![team]!
  const drawer = (team = 0) => turn(team).drawer
  const seen = (player?: string) => view(game, player, now).drawing!
  const begin = () => { for (const each of game.drawing!) run({ type: 'drawready', player: each.drawer }); wait(10000) }
  /** Gissar rätt på det egna lagets bild. */
  const guess = (player: string) => run({ type: 'drawguess', player, card: cardId((game.drawing!.find(t => t.cards[player]) ?? turn()).word) })
  return { get game() { return game }, run, wait, connect, turn, drawer, seen, begin, guess }
}

describe('Rita-gissa: alla gissar själva', () => {
  it('startar utan lag, redan från två spelare', () => {
    const m = match(['a', 'b'])
    expect(m.seen()).toMatchObject({ stage: 'waiting', match: { turn: 1, turns: 6, drawer: 1 } })
    expect(m.seen().match).not.toHaveProperty('teams')
  })

  it('rätt bild ger 80 poäng direkt och 70 efter 20 sekunder, och turen tar slut när alla har gissat rätt', () => {
    const m = match(['a', 'b', 'c'])
    m.begin()
    m.guess('b')
    expect(m.seen().stage).toBe('drawing')
    expect(m.seen().match).toMatchObject({ points: [40, 80, 0], correct: [2], won: [80] })
    m.wait(20000)
    m.guess('c')
    expect(m.seen()).toMatchObject({ stage: 'finished', word: m.turn().word })
    expect(m.seen().match).toMatchObject({ points: [40, 80, 70], correct: [2, 3], won: [80, 70] })
    expect(m.game.coins?.b ?? 0).toBe(0)
  })

  it('en frånkopplad gissare väntas inte in', () => {
    const m = match(['a', 'b', 'c'])
    m.begin()
    m.guess('b')
    m.connect(['a', 'b'])
    expect(m.seen().stage).toBe('finished')
  })

  it.each([2, 3, 6])('%i spelare turas om i fast ordning under sex omgångar, och pengarna delas ut sist', count => {
    const players = six.slice(0, count)
    const m = match(players)
    const drawers: string[] = []
    for (let i = 0; i < 6; i++) {
      expect(m.seen().match!.turn).toBe(i + 1)
      drawers.push(m.drawer())
      m.begin()
      // Bara spelare a gissar rätt när någon annan ritar.
      if (m.drawer() !== 'a') m.guess('a')
      m.wait(120000)
      if (i < 5) expect(m.game.coins).toBeUndefined()
      m.wait(10000)
    }
    expect(drawers).toEqual(Array.from({ length: 6 }, (_, i) => players[i % count]))
    // a gissade alltid rätt direkt, så snittet av de teckningar a kunde gissa är 80 (#1242).
    // Ägaren 2027-01-01 (#1397): den som ritar får hälften av bästa gissarens poäng i den omgången, och allt läggs ihop.
    // Ersätter att ritaren får lika mycket som bästa gissaren totalt. a har själv ritat utan att någon gissade.
    const drawn = (player: string) => drawers.filter(p => p === player).length
    const share = (points: number, player: string) => Math.round(points / (6 - drawn(player) + drawn(player) / 2))
    const expected = players.map(p => p === 'a' ? share(80 * (6 - drawn('a')), 'a') : share(40 * drawn(p), p))
    expect(players.map(player => m.game.coins![player])).toEqual(expected)
    expect(expected.slice(1).every(amount => amount > 0 && amount < expected[0]!)).toBe(true)
    expect(m.seen().match!.payouts).toEqual(expected)
    m.wait(10000)
    m.run({ type: 'sync' })
    expect(m.game.coins!.a).toBe(expected[0])
  })

  // #1397: den som är kvar förlorar inget på att de andra lämnar mitt i teckningen.
  it('en teckning som avbryts för att de andra lämnar räknas inte för ritaren', () => {
    const m = match(['a', 'b'])
    m.begin()
    m.guess(m.drawer() === 'a' ? 'b' : 'a')
    m.wait(120000)
    m.wait(10000)
    const drawer = m.drawer()
    m.begin()
    m.run({ type: 'leave', player: drawer === 'a' ? 'b' : 'a' })
    for (let i = 0; i < 4 && !m.game.coins?.[drawer]; i++) m.wait(120000)
    expect(m.game.coins).toEqual({ [drawer]: 80 })
  })

  // #1288: alla ritar. Sex turer bara när kortare spel väljs.
  it.each([[undefined, 9], [true, 6]] as const)('med sju till tio spelare och kortare spel %s ritar %i olika', (short, turns) => {
    const m = match(Array.from({ length: 9 }, (_, i) => `p${i}`), short)
    const drawers: string[] = []
    for (let i = 0; i < turns; i++) { expect(m.seen().match!.turns).toBe(turns); drawers.push(m.drawer()); m.begin(); m.wait(120000); m.wait(10000) }
    expect(new Set(drawers).size).toBe(turns)
    expect(m.seen().match!.payouts).toBeDefined()
  })

  it('en ny match startar inte medan den pågår, och ett ord kommer aldrig två gånger', () => {
    const m = match()
    m.begin()
    m.wait(120000)
    expect(m.run({ type: 'drawstart', player: 'a' })).toBe(false)
    m.wait(10000)
    expect(new Set(m.game.drawingWords).size).toBe(2)
  })

  it('ritaren får byta ord en gång, med nya kort, men inte efter att någon gissat rätt', () => {
    const m = match(['a', 'b', 'c'])
    m.begin()
    const word = m.turn().word
    expect(m.run({ type: 'drawskip', player: 'b', nr: 1 })).toBe(false)
    expect(m.run({ type: 'drawskip', player: 'a', nr: 1 })).toBe(true)
    expect(m.turn().word).not.toBe(word)
    expect(m.seen('b').cards!.map(card => card.id)).toContain(cardId(m.turn().word))
    expect(m.run({ type: 'drawskip', player: 'a', nr: 2 })).toBe(false)
    m.wait(120000)
    m.wait(10000)
    m.begin()
    m.guess('a')
    expect(m.run({ type: 'drawskip', player: 'b', nr: 1 })).toBe(false)
  })

  it('pausen håller kvar väntan mellan turerna', () => {
    const m = match()
    m.begin()
    m.wait(120000)
    m.run({ type: 'host', action: 'pause' })
    m.wait(60000)
    expect(m.seen().stage).toBe('finished')
    m.run({ type: 'host', action: 'resume' })
    m.wait(10000)
    expect(m.seen().stage).toBe('waiting')
  })

  it('lämnar den som ska rita tar nästa över samma omgång', () => {
    const m = match()
    m.run({ type: 'leave', player: 'a' })
    expect(m.drawer()).toBe('b')
    expect(m.seen()).toMatchObject({ stage: 'waiting', match: { turn: 1, drawer: 2 } })
  })

  it('TV:ns hoppa över avslutar spelet, och det som gissats delas ut', () => {
    const m = match(['a', 'b', 'c'])
    m.begin()
    m.guess('b')
    expect(m.run({ type: 'host', action: 'skip' })).toBe(true)
    expect(m.seen().match!.payouts).toBeDefined()
    expect(m.game.coins).toEqual({ a: 80, b: 80 })
  })

  it('med bara en spelare kvar är spelet slut', () => {
    const m = match(['a', 'b'])
    m.begin()
    m.run({ type: 'leave', player: 'b' })
    m.wait(10000)
    expect(m.seen().match!.payouts).toBeDefined()
  })
})

// Ägaren 2026-12-27: ”endast om man är fler än 10 spelare blir det lag, men då syns två samtidigt på tv, eller 3 om det är över 20.”
describe('Rita-gissa: lag bara när man är fler än tio', () => {
  const crowd = (count: number) => Array.from({ length: count }, (_, i) => `p${i}`)

  it.each([[10, 1], [11, 2], [20, 2], [21, 3], [30, 3]])('%i spelare: %i teckning(ar) samtidigt, lagen så lika stora som möjligt', (count, teams) => {
    const m = match(crowd(count))
    expect(m.game.drawing).toHaveLength(teams)
    const sizes = m.game.drawingMatch!.teams.map(team => team.length)
    expect(sizes).toHaveLength(teams)
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1)
    expect(new Set(m.game.drawing!.map(t => t.word)).size).toBe(teams)
    if (teams > 1) expect(m.seen().boards).toHaveLength(teams)
    else expect(m.seen().boards).toBeUndefined()
  })

  it('varje lag har en egen ritare och gissar bara på sitt lags bild', () => {
    const m = match(crowd(12))
    m.begin()
    for (const t of m.game.drawing!) {
      const team = m.game.drawingMatch!.teams[t.team!]!
      expect(team).toContain(t.drawer)
      expect(Object.keys(t.cards).sort()).toEqual(team.filter((p: string) => p !== t.drawer).sort())
    }
    const guesser = Object.keys(m.turn(1).cards)[0]!
    m.run({ type: 'drawguess', player: guesser, card: cardId(m.turn(0).word) })
    expect(m.game.drawingMatch!.points[guesser] ?? 0).toBe(0)
    // Mobilen ser sitt eget lags ord, aldrig det andras.
    expect(m.seen(m.drawer(0)).word).toBe(m.turn(0).word)
    expect(m.seen(m.drawer(1)).word).toBe(m.turn(1).word)
  })

  it('TV:n får varje lags streck för sig', () => {
    const m = match(crowd(12))
    m.begin()
    m.run({ type: 'stroke', player: m.drawer(1), stroke: { points: [[0.2, 0.2]], color: 'svart', width: 7 } })
    expect(m.seen().boards!.map(board => board.strokes.length)).toEqual([0, 1])
  })

  it('nästa omgång börjar först när alla lag är klara', () => {
    const m = match(crowd(12))
    m.begin()
    for (const player of Object.keys(m.turn(0).cards)) m.guess(player)
    expect(m.game.drawing!.map(t => t.stage)).toEqual(['finished', 'drawing'])
    m.wait(10000)
    expect(m.seen().match!.turn).toBe(1)
    m.wait(120000)
    m.wait(10000)
    expect(m.seen().match!.turn).toBe(2)
    expect(m.game.drawing!.map(t => t.stage)).toEqual(['waiting', 'waiting'])
  })
})
