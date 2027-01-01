import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { COUNTDOWN, FIRST_COUNTDOWN, HEAT, HOLD, LENGTH, MIN_GAP, RISE, raceCloses, ROUND_LIMIT, SOLO_UNDER, STRIDE } from './race.js'

// Skridskoloppet (#1107). Testgräns: spelmotorns play() och view() med styrd klocka.
const names = (count: number) => Array.from({ length: count }, (_, i) => 'p' + i)
let now = 1000
const context = (online: string[]) => ({ now, online, draw: () => 0 })
const run = (game: Game, command: Command, online = game.players) => {
  const next = play(game, command, context(online))
  if (!next) throw new Error('nekat: ' + JSON.stringify(command))
  return next
}
/** Alla i samma heat, som när man är minst sex: under det åker man ensam (#1143), och reglerna för ett delat heat prövas här. */
const together = (game: Game): Game => ({ ...game, race: { ...game.race!, heats: [game.players], racers: Object.fromEntries(game.players.map(p => [p, { ...Object.values(game.race!.racers)[0]! }])) } })
function start(count = 2, rule = false) {
  now = 1000
  const players = names(count)
  let game = run(newGame(), { type: 'start', players, mode: 'mini' }, players)
  game = run(game, { type: 'host', action: 'pick', minigame: 'skridskolopp' }, players)
  for (const player of players) game = run(game, { type: 'ready', phase: game.phase, player }, players)
  // Sedan ställer alla upp sig tillsammans (#1159).
  for (const player of players) game = run(game, { type: 'ready', phase: game.phase, player }, players)
  return !rule && count < SOLO_UNDER ? together(game) : game
}
type Side = 'left' | 'right' | 'mid'
const lean = (game: Game, player: string, side: Side) => play(game, { type: 'lean', leans: [{ player, side, at: now }] }, context(game.players)) ?? game
const go = (game: Game) => { now = game.race!.start; return run(game, { type: 'timeout' }) }
/** Låter tiden gå till `ms` efter start och gör det servern ska göra på vägen. */
function until(game: Game, ms: number) {
  const end = game.race!.start + ms, round = game.race!.round
  while (game.race!.round === round && !game.race!.finished && raceCloses(game.race!) <= end) {
    now = raceCloses(game.race!)
    game = run(game, { type: 'timeout' })
  }
  if (game.race!.round === round) now = end
  return game
}
/** Gungar fram och tillbaka, ett skär var `every` millisekund, i `ms` millisekunder. */
function sway(game: Game, how: Record<string, number>, ms: number) {
  const round = game.race!.round, from = now - game.race!.start
  for (let t = 50; t <= ms; t += 50) {
    game = until(game, from + t)
    if (game.race!.round !== round || game.race!.finished) return game
    for (const [player, every] of Object.entries(how)) if (t % every === 0) game = lean(game, player, (t / every) % 2 ? 'left' : 'right')
  }
  return game
}
const racer = (game: Game, seat: number) => view(game, undefined, now).race!.racers.find(r => r.seat === seat)!

describe('skridskoloppet', () => {
  it('startar efter nedräkningen med alla på samma linje', () => {
    const game = start()
    expect(view(game, undefined, now).race).toMatchObject({ stage: 'countdown', round: 1, rounds: 1, length: LENGTH, remaining: FIRST_COUNTDOWN })
    expect(view(game, undefined, now).race!.racers.map(r => [r.pos, r.x])).toEqual([[0, 0], [0, 0]])
  })

  it('den som gungar oftare kommer längre, och står man still saktar man in', () => {
    let game = go(start())
    game = sway(game, { p0: 400, p1: 800 }, 4000)
    expect(racer(game, 1).pos).toBeGreaterThan(racer(game, 2).pos * 1.5)
    const speed = () => { const before = racer(game, 1).pos; now += 500; return racer(game, 1).pos - before }
    const first = speed()
    now += 4000
    expect(speed()).toBeLessThan(first / 5)
  })

  it('ett skär är ett byte av sida, och samma sida igen eller via mitten räknas inte', () => {
    let game = go(start())
    now += 100
    game = lean(game, 'p0', 'left')
    now += 500
    game = lean(game, 'p0', 'mid')
    game = lean(game, 'p0', 'left')
    now += 1500
    game = lean(game, 'p0', 'mid')
    now += 30000
    expect(racer(game, 1).pos).toBeCloseTo(STRIDE, 1)
  })

  it('att skaka snabbt ger ingen fart', () => {
    let game = go(start())
    game = sway(game, { p0: 500, p1: MIN_GAP - 100 }, 5000)
    expect(racer(game, 2).pos).toBeLessThan(racer(game, 1).pos / 3)
  })

  // Ägaren 2027-01-01 (#1399): man reser sig efter tre sekunder. Ersätter att man är ute ur loppet i snödrivan (#1107).
  it('stannar man åt ett håll åker man ut i snödrivan, reser sig efter tre sekunder och åker vidare', () => {
    expect(RISE).toBe(3000)
    let game = go(start())
    now += 100
    game = lean(game, 'p0', 'left')
    game = until(game, 100 + HOLD)
    expect(racer(game, 1).x).toBe(0)
    game = until(game, 100 + HOLD + 1000)
    expect(racer(game, 1).x).toBeLessThan(-0.2)
    const fell = 100 + HOLD + 2500
    game = until(game, fell + 1)
    const out = racer(game, 1).out!
    expect(out.ms).toBe(fell)
    expect(view(game, 'p0', now).race!.me!.out).toEqual(out)
    // Den som ligger i drivan kan inte åka.
    const { pos } = racer(game, 1)
    now += 1000
    game = lean(game, 'p0', 'right')
    expect(racer(game, 1)).toMatchObject({ pos, out })
    game = until(game, fell + RISE)
    expect(racer(game, 1)).toMatchObject({ pos, x: 0, v: 0 })
    expect(racer(game, 1).out).toBeUndefined()
    game = lean(game, 'p0', 'left')
    now += 1000
    expect(racer(game, 1).pos).toBeGreaterThan(pos + 1)
  })

  it('den som har legat i drivan når mål och får tomtepengar för tiden', () => {
    let game = go(start())
    now += 100
    game = lean(game, 'p0', 'left')
    game = sway(game, { p1: 500 }, 8000)
    game = sway(game, { p0: 500, p1: 500 }, 60000)
    const results = view(game, undefined, now).race!.results!
    expect(results.map(r => r.seat)).toEqual([2, 1])
    expect(results[1]!.ms).toBeGreaterThan(results[0]!.ms! - 1)
    expect(results[1]!.amount).toBeGreaterThan(40)
  })

  it('mitten stoppar avdriften, och gungandet för tillbaka mot mitten', () => {
    let game = go(start())
    now += 100
    game = lean(game, 'p0', 'right')
    game = until(game, 100 + HOLD + 1000)
    const x = racer(game, 1).x
    expect(x).toBeGreaterThan(0.2)
    game = lean(game, 'p0', 'mid')
    now += 3000
    expect(racer(game, 1).x).toBeCloseTo(x, 2)
    game = lean(game, 'p0', 'left')
    expect(racer(game, 1).x).toBeLessThan(x)
  })

  // Ägaren 2027-01-01 (#1396): 2,5 minuter, och tomtepengar efter skären också för den som inte når mål. Ersätter 80 till 20
  // över en minut och 0 för övriga (#1218).
  it('först i mål vinner, loppet fortsätter tills alla är klara och skären ger tomtepengar också utan mål', () => {
    expect(ROUND_LIMIT).toBe(150000)
    let game = go(start(4))
    const before = { ...game.coins }
    // Den tredje tar tio skär och stannar sedan i mitten. Den fjärde står stilla.
    game = sway(game, { p0: 600, p1: 400, p2: 1000 }, 10000)
    game = lean(game, 'p2', 'mid')
    game = sway(game, { p0: 600, p1: 400 }, ROUND_LIMIT)
    expect(game.race!.finished).toBe(true)
    const results = view(game, undefined, now).race!.results!
    expect(results.map(r => [r.seat, r.place])).toEqual([[2, 1], [1, 2], [3, 3], [4, 4]])
    expect(results[0]!.ms!).toBeLessThan(results[1]!.ms!)
    expect(results[2]!.ms).toBeUndefined()
    // Den som nått mål har fulla 40 för skären, och 40 till 0 efter tiden.
    expect(results.map(r => r.amount)).toEqual([...[0, 1].map(i => 80 - Math.floor(40 * results[i]!.ms! / ROUND_LIMIT)), 10, 0])
    expect(results[0]!.amount).toBeGreaterThan(results[1]!.amount)
    expect(game.coins!.p1! - before!.p1!).toBe(results[0]!.amount)
    expect(game.coins!.p2! - before!.p2!).toBe(10)
    expect(game.summary).toBe('outcome')
  })

  it('den som inte når mål behåller tomtepengarna för sina skär', () => {
    let game = go(start())
    game = sway(game, { p0: 500 }, 3000)
    game = until(game, ROUND_LIMIT)
    const result = view(game, undefined, now).race!.results!.find(r => r.seat === 1)!
    expect(result.ms).toBeUndefined()
    expect(result.amount).toBe(6)
  })

  it('en minut räcker inte alltid, men den som tar det lugnt hinner i mål', () => {
    const game = sway(go(start()), { p0: 3000, p1: 3000 }, ROUND_LIMIT)
    const results = view(game, undefined, now).race!.results!
    expect(results[0]!.ms!).toBeGreaterThan(60000)
    expect(results[0]!.ms!).toBeLessThan(ROUND_LIMIT)
  })

  it('alla får åka, högst fem i taget, en gång var', () => {
    let game = start(12)
    expect(game.race!.heats.map(h => h.length)).toEqual([4, 4, 4])
    expect(game.race!.heats.flat()).toEqual(names(12))
    expect(HEAT).toBe(5)
    expect(view(game, 'p5', now).race).toMatchObject({ turn: 2 })
    expect(view(game, 'p5', now).race!.me).toBeUndefined()
    game = go(game)
    game = until(game, ROUND_LIMIT)
    expect(game.race!.round).toBe(2)
    // Ingen ny uppställning mellan heaten (#1159).
    expect(game.between).toBeUndefined()
    expect(view(game, undefined, now).race!.remaining).toBe(COUNTDOWN)
    expect(view(game, 'p0', now).race!.turn).toBeUndefined()
  })

  it('paus stoppar klockan, och värden kan hoppa över', () => {
    let game = go(start())
    now += 100
    game = lean(game, 'p0', 'left')
    // Tappar TV:n anslutningen stannar klockan.
    game = run(game, { type: 'drop' })
    now += 20000
    expect(racer(game, 1).x).toBe(0)
    game = run(game, { type: 'host', action: 'resume' })
    expect(racer(game, 1).out).toBeUndefined()
    game = run(game, { type: 'host', action: 'skip' })
    expect(game.race!.finished).toBe(true)
  })
})

// Ägaren 2026-12-28 (#1143): under 6 spelare åker man ensam i turordning på snabbloppet.
describe('ensam i turordning', () => {
  it.each([[2, [1, 1]], [5, [1, 1, 1, 1, 1]], [6, [3, 3]], [11, [4, 4, 3]]])('%i spelare ger heat om %j', (count, sizes) => {
    const game = start(count, true)
    expect(game.race!.heats.map(heat => heat.length)).toEqual(sizes)
    expect(game.race!.heats.flat()).toEqual(names(count))
  })
})

describe('diagonala skär', () => {
  it('ger dubbelt så mycket fart som ett vanligt', () => {
    const speed = (full?: true) => {
      let game = go(start())
      now += 1000
      game = play(game, { type: 'lean', leans: [{ player: game.race!.heats[0]![0]!, side: 'left', at: now, ...full && { full } }] }, context(game.players))!
      return view(game, game.race!.heats[0]![0]!, now).race!.me!.v
    }
    expect(speed(true)).toBeCloseTo(speed() * 2)
  })

  // #1396: handen och benet kommer sällan exakt samtidigt. Skäret får sin andra hälft när det andra syns, men bara en gång.
  it('blir lika snabbt när benet kommer strax efter handen', () => {
    let game = go(start())
    const player = game.race!.heats[0]![0]!
    const skate = (side: Side, full?: true) => { game = play(game, { type: 'lean', leans: [{ player, side, at: now, ...full && { full } }] }, context(game.players)) ?? game }
    const speed = () => view(game, player, now).race!.me!.v
    now += 1000
    skate('left')
    const single = speed()
    skate('left', true)
    expect(speed()).toBeCloseTo(single * 2)
    skate('mid')
    skate('left', true)
    expect(speed()).toBeCloseTo(single * 2)
    expect(game.race!.racers[player]!.strides).toBe(2)
  })
})

// Ägaren 2026-12-28 (#1159): man övar före Redo, och efter sista Redo kommer en kort nedräkning.
describe('nedräkningen efter Redo', () => {
  it('är lika kort före första rundan som före de andra', () => {
    expect(FIRST_COUNTDOWN).toBe(COUNTDOWN)
  })
})
