import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { clears, COUNTDOWN, FIRST_COUNTDOWN, heatSizes, PUSH_GAP, ROUND_LIMIT, ROUNDS, skatingCloses, TRACK } from './skating.js'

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

// #1052: upp till 5 åker samtidigt. Från 6 i heat om 2–3, med många upp till 5 i ungefär sex heat. Ingen åker ensam.
describe('heat', () => {
  const many = (count: number) => Array.from({ length: count }, (_, i) => 'p' + (i + 1))
  const all = (who: string[]) => ({ now, online: who, draw: () => 0 })

  it('delar spelarna i heat', () => {
    expect([2, 5, 6, 7, 8, 12, 18, 19, 30].map(heatSizes)).toEqual([[2], [5], [3, 3], [3, 2, 2], [3, 3, 2], [3, 3, 3, 3], [3, 3, 3, 3, 3, 3], [4, 3, 3, 3, 3, 3], [5, 5, 5, 5, 5, 5]])
  })

  it('alla heat åker lika många gånger, i tur och ordning, och bara heatet flyttar sig', () => {
    const who = many(7)
    let game = start(who)
    expect(view(game, undefined, now).skating).toMatchObject({ heat: 1, heats: 3, rounds: 6 })
    expect(view(game, undefined, now).skating!.racers.map(r => r.seat)).toEqual([1, 2, 3])
    expect(view(game, 'p1', now).skating).toMatchObject({ me: { seat: 1 }, turn: 1 })
    expect(view(game, 'p4', now).skating!.me).toBeUndefined()
    expect(view(game, 'p4', now).skating!.turn).toBe(2)
    now = game.skating!.start
    game = play(game, { type: 'timeout' }, all(who))!
    expect(play(game, { type: 'skate', moves: [{ player: 'p4', move: 'push', at: now }] }, all(who))).toBeUndefined()
    const raced: number[][] = []
    for (let round = 1; round <= 6; round++) {
      raced.push(view(game, undefined, now).skating!.racers.map(r => r.seat))
      now = game.skating!.start + ROUND_LIMIT
      game = play(game, { type: 'timeout' }, all(who))!
    }
    expect(raced).toEqual([[1, 2, 3], [4, 5], [6, 7], [1, 2, 3], [4, 5], [6, 7]])
    expect(game.skating!.finished).toBe(true)
    expect(view(game, undefined, now).skating!.results!.map(r => r.ms)).toEqual(Array(7).fill(ROUND_LIMIT * 2))
  })

  it.each([[10, 4], [15, 5], [30, 6]])('med %i spelare blir det %i heat och lika många omgångar', (count, rounds) => {
    expect(view(start(many(count)), undefined, now).skating).toMatchObject({ heats: rounds, rounds })
  })

  it('varje hål har en pil som visar vart man svänger', () => {
    const track = view(start(), undefined, now).skating!.track
    for (const { kind, side } of track) expect(side).toEqual(kind === 'hole' ? expect.stringMatching(/^(left|right)$/) : undefined)
  })
})
