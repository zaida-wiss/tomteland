import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Game } from './engine.js'

// Testgräns: lagspelet i Rita-gissa (#505) via play() och view(). Tiden kommer från context.now.
const six = ['a', 'b', 'c', 'd', 'e', 'f']

function match(players = six) {
  let now = 1000
  const context = () => ({ now, online: players })
  let game: Game = play(newGame(), { type: 'start', players })!
  game = play(game, { type: 'drawstart', player: players[0]! }, context())!
  const run = (command: Parameters<typeof play>[1]) => {
    const next = play(game, command, context())
    if (next) game = next
    return !!next
  }
  const wait = (ms: number) => { now += ms; run({ type: 'timeout' }) }
  const drawer = () => game.drawing!.drawer
  const seen = (player?: string) => view(game, player, now).drawing!
  /** Spelar turen klart med `words` rätta ord. Står sedan kvar i pausen före nästa tur. */
  const turn = (words: number) => {
    const player = drawer()
    run({ type: 'drawready', player })
    wait(10000)
    for (let i = 0; i < words; i++) { wait(1500); run({ type: 'drawright', player, nr: game.drawing!.nr }) }
    wait(120000)
  }
  return { get game() { return game }, run, wait, turn, drawer, seen }
}

const teamOf = (teams: number[][], player: string, players = six) => teams.findIndex(team => team.includes(players.indexOf(player) + 1))

describe('Rita-gissa: lag', () => {
  it('sex spelare: tre lag om två, sex turer, och vinnarlaget delar 300 tomtepengar en gång', () => {
    const m = match()
    const { teams } = m.seen().match!
    expect(teams.map(team => team.length)).toEqual([2, 2, 2])
    expect(teams.flat().sort()).toEqual([1, 2, 3, 4, 5, 6])
    const drawers: string[] = []
    for (let i = 0; i < 6; i++) {
      expect(m.seen().match!.team).toBe(i % 3)
      expect(m.seen().stage).toBe('waiting')
      expect(teamOf(teams, m.drawer())).toBe(i % 3)
      drawers.push(m.drawer())
      // Andra laget klarar två ord per tur, de andra inget.
      m.turn(i % 3 === 1 ? 2 : 0)
      expect(m.seen().match!.result).toBeUndefined()
      m.wait(10000)
    }
    // En ny person ritar andra gången.
    expect(new Set(drawers).size).toBe(6)
    expect(m.seen().match).toMatchObject({ scores: [0, 4, 0], result: { winners: [1], share: 150 } })
    for (const seat of teams[1]!) expect(m.game.coins![six[seat - 1]!]).toBe(150)
    expect(Object.values(m.game.coins!).reduce((sum, amount) => sum + amount, 0)).toBe(300)
    m.wait(10000)
    m.run({ type: 'sync' })
    expect(Object.values(m.game.coins!).reduce((sum, amount) => sum + amount, 0)).toBe(300)
  })

  it('två lag vid 4 och 5 spelare, tre från 6, så lika stora som möjligt', () => {
    for (const [count, sizes] of [[4, [2, 2]], [5, [3, 2]], [7, [3, 2, 2]], [30, [10, 10, 10]]] as const) {
      const players = Array.from({ length: count }, (_, i) => `p${i}`)
      expect(match(players).seen().match!.teams.map(team => team.length)).toEqual(sizes)
    }
  })

  it('under 4 spelare finns inga lag', () => {
    expect(match(['a', 'b', 'c']).seen().match).toBeUndefined()
  })

  it('varje spelare får veta sitt lag, och ingen ny match startar medan den pågår', () => {
    const m = match()
    const { teams } = m.seen().match!
    for (const player of six) expect(m.seen(player).match!.mine).toBe(teamOf(teams, player))
    expect(m.seen().match!.mine).toBeUndefined()
    m.turn(0)
    expect(m.run({ type: 'drawstart', player: 'a' })).toBe(false)
  })

  it('lika resultat: lagen på förstaplatsen delar potten lika', () => {
    const m = match()
    for (let i = 0; i < 6; i++) { m.turn(i % 3 === 2 ? 0 : 1); m.wait(10000) }
    expect(m.seen().match!.result).toEqual({ winners: [0, 1], share: 75 })
  })

  it('pausen håller kvar väntan mellan turerna', () => {
    const m = match()
    m.turn(0)
    m.run({ type: 'host', action: 'pause' })
    m.wait(60000)
    expect(m.seen().stage).toBe('finished')
    m.run({ type: 'host', action: 'resume' })
    m.wait(10000)
    expect(m.seen().stage).toBe('waiting')
  })

  it('lämnar den som ska rita tar en annan i laget över, och ett tomt lag hoppas över', () => {
    const m = match()
    const first = m.drawer()
    m.run({ type: 'leave', player: first })
    expect(m.drawer()).not.toBe(first)
    expect(m.seen()).toMatchObject({ stage: 'waiting', match: { team: 0 } })

    const second = m.seen().match!.teams[1]!.map(seat => six[seat - 1]!)
    for (const player of second) m.run({ type: 'leave', player })
    m.turn(0)
    m.wait(10000)
    expect(m.seen().match!.team).toBe(2)
  })

  it('lämnar hela laget före matchens sista tur avgörs matchen ändå', () => {
    const m = match()
    for (let i = 0; i < 5; i++) { m.turn(i % 3 === 0 ? 1 : 0); m.wait(10000) }
    for (const seat of m.seen().match!.teams[2]!) m.run({ type: 'leave', player: six[seat - 1]! })
    m.wait(10000)
    expect(m.seen().match!.result).toEqual({ winners: [0], share: 150 })
  })
})
