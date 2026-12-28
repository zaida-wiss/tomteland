import { describe, expect, it } from 'vitest'
import { newGame, view, type Command, type Game } from './engine.js'
import { play } from './testPlay.js'
import { clears, COUNTDOWN, FIRST_COUNTDOWN, PUSH_GAP, ROUND_LIMIT, ROUNDS, skatingCloses, TRACK } from './skating.js'

// Skridskoåkningen (#1016). Testgräns: spelmotorns play() och view() med styrd klocka.
const players = ['a', 'b']
let now = 1000
const context = (online = players) => ({ now, online, draw: () => 0 })
const run = (game: Game, command: Command, online?: string[]) => {
  const next = play(game, command, context(online))
  if (!next) throw new Error('nekat: ' + JSON.stringify(command))
  return next
}
function start(who = players) {
  now = 1000
  let game = run(newGame(), { type: 'start', players: who, mode: 'mini' }, who)
  game = run(game, { type: 'host', action: 'pick', minigame: 'skridskor' }, who)
  for (const player of who) game = run(game, { type: 'ready', phase: game.phase, player }, who)
  return game
}
type Move = 'push' | 'jump' | 'duck' | 'left' | 'right'
const skate = (game: Game, player: string, move: Move) => play(game, { type: 'skate', moves: [{ player, move, at: now }] }, context()) ?? game
const go = (game: Game) => { now = game.skating!.start; return run(game, { type: 'timeout' }) }

/** Åker hela banan och gör rätt rörelse vid varje hinder. */
function lap(game: Game, player: string, pace = PUSH_GAP) {
  const round = game.skating!.round
  while (game.skating!.round === round && !game.skating!.finished && game.skating!.skaters[player]!.ms === undefined) {
    now += pace
    const waiting = view(game, player, now).skating!.me!.waiting
    game = skate(game, player, waiting ? (waiting === 'branch' ? 'duck' : 'jump') : 'push')
  }
  return game
}

describe('skridskoåkning', () => {
  it('börjar med en nedräkning på TV:n och en bana med alla tre sorters hinder', () => {
    const game = start()
    const tv = view(game, undefined, now).skating!
    expect(tv).toMatchObject({ stage: 'countdown', round: 1, rounds: ROUNDS, length: TRACK, remaining: FIRST_COUNTDOWN })
    expect(tv.racers).toEqual([{ seat: 1, pos: 0 }, { seat: 2, pos: 0 }])
    expect(new Set(tv.track.map(o => o.kind))).toEqual(new Set(['log', 'hole', 'branch']))
  })

  it('rätt rörelse per hinder', () => {
    expect((['jump', 'duck', 'left', 'right'] as const).filter(m => clears('log', m))).toEqual(['jump'])
    expect((['jump', 'duck', 'left', 'right'] as const).filter(m => clears('hole', m))).toEqual(['jump', 'left', 'right'])
    expect((['jump', 'duck', 'left', 'right'] as const).filter(m => clears('branch', m))).toEqual(['duck'])
  })

  it('räknar inga tag före start, och högst ett per kort stund', () => {
    let game = start()
    game = skate(game, 'a', 'push')
    expect(game.skating!.skaters.a!.pos).toBe(0)
    game = go(game)
    game = skate(game, 'a', 'push')
    game = skate(game, 'a', 'push')
    expect(game.skating!.skaters.a!.pos).toBe(1)
    now += PUSH_GAP
    game = skate(game, 'a', 'push')
    expect(game.skating!.skaters.a!.pos).toBe(2)
  })

  it('stannar vid ett hinder tills rätt rörelse kommer, och ingen åker ut', () => {
    let game = go(start())
    const first = game.skating!.track[0]!
    for (let i = 0; i < first.at + 5; i++) { now += PUSH_GAP; game = skate(game, 'a', 'push') }
    expect(view(game, 'a', now).skating!.me).toMatchObject({ pos: first.at, waiting: first.kind })
    game = skate(game, 'a', first.kind === 'branch' ? 'jump' : 'duck')
    expect(view(game, 'a', now).skating!.me!.waiting).toBe(first.kind)
    game = skate(game, 'a', first.kind === 'branch' ? 'duck' : 'jump')
    expect(view(game, 'a', now).skating!.me!.waiting).toBeUndefined()
    now += PUSH_GAP
    expect(skate(game, 'a', 'push').skating!.skaters.a!.pos).toBe(first.at + 1)
  })

  it('en rörelse strax före hindret räcker', () => {
    let game = go(start())
    const first = game.skating!.track[0]!
    for (let i = 0; i < first.at - 1; i++) { now += PUSH_GAP; game = skate(game, 'a', 'push') }
    game = skate(game, 'a', first.kind === 'branch' ? 'duck' : 'jump')
    now += PUSH_GAP
    game = skate(game, 'a', 'push')
    expect(view(game, 'a', now).skating!.me!.waiting).toBeUndefined()
  })

  it('sex omgångar, sedan vinner den med kortast sammanlagd tid och får potten efter placering', () => {
    let game = start()
    for (let round = 1; round <= ROUNDS; round++) {
      expect(game.skating!.round).toBe(round)
      game = go(game)
      game = lap(game, 'a')
      game = lap(game, 'b', PUSH_GAP * 2)
      if (round < ROUNDS) expect(view(game, undefined, now).skating).toMatchObject({ stage: 'countdown', remaining: COUNTDOWN })
    }
    expect(game.skating!.finished).toBe(true)
    expect(game.summary).toBe('outcome')
    // 100 att börja med i Bara minispel (#1021), och potten på 100.
    expect(game.coins).toEqual({ a: 160, b: 140 })
    expect(view(game, undefined, now).skating!.results!.map(r => [r.seat, r.place])).toEqual([[1, 1], [2, 2]])
  })

  it('omgången tar slut vid tidsgränsen även om någon inte är i mål', () => {
    let game = go(start())
    game = lap(game, 'a')
    now = skatingCloses(game.skating!)
    expect(now).toBe(game.skating!.start + ROUND_LIMIT)
    game = run(game, { type: 'timeout' })
    expect(game.skating!.round).toBe(2)
  })

  it('en frånkopplad väntas inte in', () => {
    let game = go(start())
    game = lap(game, 'a')
    game = run(game, { type: 'sync' }, ['a'])
    expect(game.skating!.round).toBe(2)
  })

  it('ett nätavbrott pausar: klockan och rörelserna stannar', () => {
    let game = go(start())
    const begun = game.skating!.start
    game = run(game, { type: 'drop' })
    now += 10000
    expect(skatingCloses(game.skating!)).toBe(Infinity)
    game = skate(game, 'a', 'push')
    expect(game.skating!.skaters.a!.pos).toBe(0)
    game = run(game, { type: 'resume', player: 'a' })
    game = run(game, { type: 'resume', player: 'b' })
    expect(game.skating!.start).toBe(begun + 10000)
  })

  it('går att hoppa över, och menyn kommer sedan utan spår av banan', () => {
    let game = go(start())
    game = run(game, { type: 'host', action: 'skip' })
    expect(game.summary).toBe('outcome')
    game = run(game, { type: 'host', action: 'skip' })
    game = run(game, { type: 'host', action: 'skip' })
    expect(game.menu).toBe(true)
    expect(game.skating).toBeUndefined()
  })
})

// #1052: alltid 6 omgångar, och alla får åka lika många gånger. Upp till 5 åker samtidigt. Ingen åker ensam.
describe('heat', () => {
  const many = (count: number) => Array.from({ length: count }, (_, i) => 'p' + (i + 1))
  const all = (who: string[]) => ({ now, online: who, draw: () => 0 })
  /** Platserna som åker i varje omgång, tills spelet är slut. */
  function race(count: number) {
    const who = many(count)
    let game = start(who)
    const raced: number[][] = []
    while (!game.skating!.finished && raced.length < 40) {
      const tv = view(game, undefined, now).skating!
      expect(tv).toMatchObject({ round: raced.length + 1, rounds: ROUNDS })
      raced.push(tv.racers.map(r => r.seat))
      now = game.skating!.start + ROUND_LIMIT
      game = play(game, { type: 'timeout' }, all(who))!
    }
    return { raced, game }
  }

  it.each(Array.from({ length: 29 }, (_, i) => i + 2))('%i spelare: 6 omgångar och alla åker lika många gånger', count => {
    const { raced, game } = race(count)
    expect(raced).toHaveLength(6)
    for (const heat of raced) {
      expect(heat.length).toBeGreaterThanOrEqual(2)
      expect(heat.length).toBeLessThanOrEqual(5)
      expect(new Set(heat).size).toBe(heat.length)
    }
    const times = many(count).map((_, i) => raced.filter(heat => heat.includes(i + 1)).length)
    expect(new Set(times).size).toBe(1)
    expect(times[0]).toBeGreaterThanOrEqual(1)
    if (count <= 5) expect(times[0]).toBe(6)
    // Lika många åk, så att de sammanlagda tiderna går att jämföra. Alla får ett resultat.
    expect(view(game, undefined, now).skating!.results!.map(r => r.ms)).toEqual(Array(count).fill(ROUND_LIMIT * times[0]!))
  })

  it('den som väntar får veta sin omgång och kan inte flytta sig', () => {
    const who = many(10)
    let game = start(who)
    expect(view(game, 'p1', now).skating).toMatchObject({ me: { seat: 1 }, turn: 1 })
    expect(view(game, 'p5', now).skating!.me).toBeUndefined()
    expect(view(game, 'p5', now).skating!.turn).toBe(2)
    now = game.skating!.start
    game = play(game, { type: 'timeout' }, all(who))!
    expect(play(game, { type: 'skate', moves: [{ player: 'p5', move: 'push', at: now }] }, all(who))).toBeUndefined()
  })

  it('den som har åkt klart får ingen ny omgång', () => {
    const who = many(30)
    let game = start(who)
    now = game.skating!.start + ROUND_LIMIT
    game = play(game, { type: 'timeout' }, all(who))!
    expect(view(game, 'p1', now).skating!.turn).toBeUndefined()
  })

  it('varje hål har en pil som visar vart man svänger', () => {
    const track = view(start(), undefined, now).skating!.track
    for (const { kind, side } of track) expect(side).toEqual(kind === 'hole' ? expect.stringMatching(/^(left|right)$/) : undefined)
  })
})
