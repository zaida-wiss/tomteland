import { describe, expect, it } from 'vitest'
import { newGame, view, type Game } from './engine.js'
import { play } from './testPlay.js'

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

const total = (game: Game) => Object.values(game.coins ?? {}).reduce((sum, amount) => sum + amount, 0)

describe('Rita-gissa: lag', () => {
  it('sex spelare: tre lag om två, sex turer, och var och en i laget får 50 per rätt ord, direkt och en gång', () => {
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
    expect(m.seen().match).toMatchObject({ scores: [0, 4, 0], result: { winners: [1] } })
    for (const seat of teams[1]!) expect(m.game.coins![six[seat - 1]!]).toBe(200)
    expect(Object.values(m.game.coins!).reduce((sum, amount) => sum + amount, 0)).toBe(400)
    m.wait(10000)
    m.run({ type: 'sync' })
    expect(Object.values(m.game.coins!).reduce((sum, amount) => sum + amount, 0)).toBe(400)
  })

  it('hela laget, även den som ritar, får 50 direkt vid rätt ord, och överhopp ger inget (#905)', () => {
    const m = match()
    const team = m.seen().match!.teams[0]!.map(seat => six[seat - 1]!)
    const player = m.drawer()
    m.run({ type: 'drawready', player })
    m.wait(10000)
    m.run({ type: 'drawskip', player, nr: m.game.drawing!.nr })
    expect(total(m.game)).toBe(0)
    m.wait(1500)
    m.run({ type: 'drawright', player, nr: m.game.drawing!.nr })
    expect(team).toContain(player)
    expect(m.game.coins).toEqual(Object.fromEntries(team.map(p => [p, 50])))
    // Ett dubbeltryck ger inget mer.
    m.run({ type: 'drawright', player, nr: m.game.drawing!.nr - 1 })
    m.run({ type: 'host', action: 'skip' })
    expect(total(m.game)).toBe(100)
  })

  // #1011, ägaren 2026-12-27: sex omgångar, lika många per lag.
  it.each([4, 5])('%i spelare: två lag ritar tre turer var, och lagets medlemmar turas om', count => {
    const players = six.slice(0, count)
    const m = match(players)
    const drawers: string[] = []
    for (let i = 0; i < 6; i++) {
      expect(m.seen().match!.team).toBe(i % 2)
      drawers.push(m.drawer())
      m.turn(i % 2 === 0 ? 1 : 0)
      m.wait(10000)
    }
    expect(m.seen().match!.result).toEqual({ winners: [0] })
    // Ingen i ett lag ritar en gång till förrän alla i laget har ritat.
    expect(new Set(drawers).size).toBe(count)
    for (const team of [0, 1]) {
      const own = drawers.filter((_, i) => i % 2 === team)
      const size = m.seen().match!.teams[team]!.length
      expect(own).toEqual(own.map((_, i) => own[i % size]))
    }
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

  /** Sex turer där lag 0 och 1 klarar ett ord var per tur och lag 2 inget. */
  const tied = () => {
    const m = match()
    for (let i = 0; i < 6; i++) { m.turn(i % 3 === 2 ? 0 : 1); m.wait(10000) }
    return m
  }

  it('lika på förstaplatsen: utslag i Rita-gissa bara mellan de lagen, inget utöver de rätta orden (#511)', () => {
    const m = tied()
    expect(m.seen().match!.result).toBeUndefined()
    expect(m.seen()).toMatchObject({ stage: 'waiting', match: { team: 0, playoff: [0, 1] } })
    expect(teamOf(m.seen().match!.teams, m.drawer())).toBe(0)
    expect(total(m.game)).toBe(400)
  })

  it('utslagets teckningstid är sammanlagt 60 sekunder, och rätta ord ger 50 även där', () => {
    const m = tied()
    for (const [team, words] of [[0, 0], [1, 1]] as const) {
      expect(m.seen().match!.team).toBe(team)
      const player = m.drawer()
      m.run({ type: 'drawready', player })
      m.wait(10000)
      expect(m.seen()).toMatchObject({ stage: 'drawing', remaining: 30000 })
      for (let i = 0; i < words; i++) { m.wait(1500); m.run({ type: 'drawright', player, nr: m.game.drawing!.nr }) }
      m.wait(30000)
      expect(m.seen().stage).toBe('finished')
      m.wait(10000)
    }
    expect(m.seen().match!.result).toEqual({ winners: [1] })
    m.wait(10000)
    m.run({ type: 'sync' })
    expect(total(m.game)).toBe(500)
  })

  it('blir utslaget lika görs ett nytt, tills någon vinner', () => {
    const m = tied()
    for (let i = 0; i < 2; i++) { m.turn(1); m.wait(10000) }
    expect(m.seen().match!.result).toBeUndefined()
    expect(m.seen()).toMatchObject({ stage: 'waiting', match: { team: 0, playoff: [0, 1] } })
    m.turn(1); m.wait(10000); m.turn(0); m.wait(10000)
    expect(m.seen().match!.result).toEqual({ winners: [0] })
    expect(total(m.game)).toBe(700)
  })

  it('lämnar ett helt lag under utslaget vinner det andra', () => {
    const m = tied()
    for (const seat of m.seen().match!.teams[1]!) m.run({ type: 'leave', player: six[seat - 1]! })
    m.turn(0); m.wait(10000)
    expect(m.seen().match!.result).toEqual({ winners: [0] })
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
    expect(m.seen().match!.result).toEqual({ winners: [0] })
  })
})
