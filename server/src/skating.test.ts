import { describe, expect, it } from 'vitest'
import { newGame, view, type Command, type Game } from './engine.js'
import { play } from './testPlay.js'
import { clears, COUNTDOWN, EARLY, FIRST_COUNTDOWN, GLIDE, GRACE, WARN, LANES, PUSH_GAP, RISE, ROUND_LIMIT, skatingCloses, TRACK, type Obstacle } from './skating.js'

// Skridskoåkningen (#1016, #1077). Testgräns: spelmotorns play() och view() med styrd klocka.
const players = ['a', 'b']
let now = 1000
let seed = 0
const context = (online = players) => ({ now, online, draw: (max: number) => seed % max })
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
/** Låter tiden gå till `ms` efter start, och gör det servern ska göra på vägen. */
function until(game: Game, ms: number, online?: string[]) {
  const end = game.skating!.start + ms, round = game.skating!.round
  while (game.skating!.round === round && !game.skating!.finished && skatingCloses(game.skating!) <= end) {
    now = skatingCloses(game.skating!)
    game = run(game, { type: 'timeout' }, online)
  }
  if (game.skating!.round === round) now = end
  return game
}
const mine = (game: Game, player = 'a') => view(game, player, now).skating!.me!
/** Det som tar nissen förbi hindret i sitt spår: byta spår för en snödriva, annars hoppa eller ducka. */
const right = (ahead: { kind: string, side?: 'left' | 'right' }): Move => ahead.kind === 'drift' ? ahead.side! : ahead.kind === 'hole' ? 'jump' : 'duck'
/** Byter spår tills det första hindret i spåret är av sorten `kind`. */
function choose(game: Game, player: string, kind: Obstacle['kind']) {
  const goal = game.skating!.track.find(o => o.at === game.skating!.track[0]!.at && o.kind === kind)!.lane
  while (game.skating!.skaters[player]!.lane !== goal) game = skate(game, player, goal < game.skating!.skaters[player]!.lane ? 'left' : 'right')
  return game
}

/** Åker en omgång. `rows`: så många hinder som spelaren klarar. `pace`: hur ofta hen tar fart (0: aldrig). */
function race(game: Game, how: Record<string, { rows?: number, pace?: number }>) {
  const round = game.skating!.round
  while (game.skating!.round === round && !game.skating!.finished) {
    now += 250
    if (skatingCloses(game.skating!) <= now) game = run(game, { type: 'timeout' })
    for (const [player, { rows = 99, pace = 0 }] of Object.entries(how)) {
      if (game.skating!.round !== round || game.skating!.finished) break
      const me = mine(game, player)
      if (me.ahead && me.ahead.in <= 750 && game.skating!.skaters[player]!.passed < rows) game = skate(game, player, right(me.ahead))
      else if (pace && now % pace < 250) game = skate(game, player, 'push')
    }
  }
  return game
}

describe('skridskoåkning', () => {
  it('börjar med en nedräkning, och nissarna står i egna spår', () => {
    const tv = view(start(), undefined, now).skating!
    expect(tv).toMatchObject({ stage: 'countdown', round: 1, rounds: 2, length: TRACK, remaining: FIRST_COUNTDOWN, glide: GLIDE })
    expect(tv.racers.map(r => [r.seat, r.pos])).toEqual([[1, 0], [2, 0]])
    expect(new Set(tv.racers.map(r => r.lane)).size).toBe(2)
  })

  // Ägaren: ”oavsett vart man åker på banan så måste det finnas hinder”, i alla fyra spåren.
  it.each([0, 1, 2, 3, 5, 7])('har hinder i alla fyra spåren på varje rad, och aldrig något spår som är fritt (lott %i)', n => {
    seed = n
    const { track } = view(start(), undefined, now).skating!
    seed = 0
    expect(LANES).toBe(4)
    const rows = [...new Set(track.map(o => o.at))]
    expect(rows.length).toBe(4)
    for (const [i, at] of rows.entries()) {
      expect(at - (rows[i - 1] ?? 0)).toBeGreaterThanOrEqual(6)
      expect(track.filter(o => o.at === at).map(o => o.lane).sort()).toEqual([0, 1, 2, 3])
      // En enda snödriva per rad, så det finns alltid ett grannspår att byta till.
      expect(track.filter(o => o.at === at && o.kind === 'drift').length).toBe(1)
    }
    // Lika svårt för alla: varje spår har en av varje sort.
    for (let lane = 0; lane < LANES; lane++) expect(track.filter(o => o.lane === lane).map(o => o.kind).sort()).toEqual(['branch', 'drift', 'hole', 'line'])
    // Tipspilen i snödrivans spår pekar aldrig av banan.
    for (const { kind, side, lane } of track) {
      if (kind !== 'drift') expect(side).toBeUndefined()
      else expect([0, 1, 2, 3]).toContain(lane + (side === 'left' ? -1 : 1))
    }
  })

  it('rätt rörelse per hinder: ducka under linan och bågen, hoppa över vaken. Snödrivan går bara att åka runt', () => {
    const passing = (kind: Obstacle['kind']) => (['push', 'jump', 'duck', 'left', 'right'] as const).filter(m => clears(kind, m))
    expect([passing('line'), passing('branch'), passing('hole'), passing('drift')]).toEqual([['duck'], ['duck'], ['jump'], []])
  })

  it('man byter spår när man vill, ett åt gången, men inte av banan', () => {
    let game = until(go(start()), 1000)
    const lane = () => mine(game).lane
    const lanes = [lane()]
    for (const move of ['left', 'left', 'left', 'right', 'right', 'right', 'right', 'right'] as const) {
      game = skate(game, 'a', move)
      lanes.push(lane())
    }
    expect(lanes).toEqual([1, 0, 0, 0, 1, 2, 3, 3, 3])
  })

  it('en missad tipspil är ingen krasch: man kraschar bara i det som står i spåret', () => {
    let game = go(start())
    game = choose(game, 'a', 'hole')
    const first = game.skating!.track[0]!
    game = until(game, first.at * GLIDE - 500)
    game = skate(game, 'a', 'jump')
    game = until(game, first.at * GLIDE + GRACE)
    expect(mine(game).out).toBeUndefined()
  })

  it('byter man spår för sent åker man in i det som stod i spåret', () => {
    let game = go(start())
    game = choose(game, 'a', 'drift')
    const at = game.skating!.track[0]!.at * GLIDE
    game = until(game, at + GRACE)
    expect(mine(game).out).toEqual({ kind: 'drift', ms: at })
    // Den som ligger ner kan inte göra något förrän den har rest sig.
    expect(play(game, { type: 'skate', moves: [{ player: 'a', move: 'right', at: now }] }, context())).toBeUndefined()
  })

  it('nissen glider framåt av sig själv, och varje tag ger en skjuts', () => {
    let game = start()
    game = skate(game, 'a', 'push')
    expect(game.skating!.skaters.a!.pos).toBe(0)
    game = until(go(game), 1000)
    expect(mine(game).pos).toBe(1)
    game = skate(game, 'a', 'push')
    game = skate(game, 'a', 'push')
    expect(mine(game).pos).toBe(2)
    now += PUSH_GAP
    game = skate(game, 'a', 'push')
    expect(mine(game).pos).toBeCloseTo(3)
  })

  // Ägaren 2026-12-28 (#1159): hindret ska synas i god tid. Ersätter att en skjuts fick ta nissen till ett tag före.
  it('en skjuts tar aldrig nissen närmare ett hinder än tre tag, så att man hinner reagera', () => {
    let game = until(go(start()), 2500)
    game = skate(game, 'a', 'push')
    expect(mine(game).pos).toBe(3)
    now += PUSH_GAP
    game = skate(game, 'a', 'push')
    expect(mine(game)).toMatchObject({ pos: 3.25, ahead: { in: 2750 } })
  })

  it('mobilen får veta vad som står i spåret, och att den kraschade och när', () => {
    let game = choose(go(start()), 'a', 'line')
    game = until(game, 4000)
    expect(mine(game).ahead).toEqual({ kind: 'line', in: 2000 })
    game = skate(game, 'b', 'push')
    now = game.skating!.start + 6 * GLIDE + GRACE
    expect(mine(game).out).toEqual({ kind: 'line', ms: 6 * GLIDE })
    expect(mine(game).pos).toBe(6)
    expect(view(game, undefined, now).skating!.racers[0]!.out).toEqual({ kind: 'line', ms: 6 * GLIDE })
  })

  it.each<[string, number, boolean]>([
    ['strax före hindret', -1000, true],
    ['precis efter, inom fördröjningen', GRACE - 100, true],
    ['alldeles för tidigt', -4000, false],
    ['för sent', GRACE + 100, false]
  ])('ett hopp %s', (_, offset, clear) => {
    let game = choose(go(start()), 'a', 'hole')
    const at = 6 * GLIDE
    game = until(game, at + offset)
    game = skate(game, 'a', 'jump')
    game = skate(game, 'b', 'push')
    game = until(game, at + GRACE + 200)
    expect(mine(game).out === undefined).toBe(clear)
    if (clear) expect(mine(game)).toMatchObject({ act: { move: 'jump' } })
  })

  it('en rörelse syns på TV:n direkt', () => {
    let game = until(go(start()), 1000)
    game = skate(game, 'a', 'left')
    expect(view(game, undefined, now).skating!.racers[0]).toMatchObject({ lane: 0, act: { move: 'left', at: 1000 } })
  })

  // Ägaren 2027-01-01 (#1399): ”Ja man ska få resa sig efter 3 sekunder”. Ersätter att man är ute efter en krasch (#1077).
  it('den som kraschar reser sig efter tre sekunder och åker vidare från samma plats', () => {
    expect(RISE).toBe(3000)
    let game = go(start())
    const fell = 6 * GLIDE + GRACE
    game = until(game, fell)
    expect(mine(game)).toMatchObject({ pos: 6, out: { ms: 6 * GLIDE } })
    expect(mine(game).ahead).toBeUndefined()
    game = until(game, fell + RISE - 1)
    expect(mine(game).out).toBeDefined()
    game = until(game, fell + RISE)
    expect(mine(game).out).toBeUndefined()
    // Hindret är passerat, och nästa kommer i god tid.
    expect(mine(game)).toMatchObject({ pos: 6, stop: 12, ahead: { in: 6 * GLIDE } })
    game = until(game, fell + RISE + 1000)
    expect(mine(game).pos).toBe(7)
  })

  it('den som kraschar i varje hinder kommer ändå i mål, bara senare', () => {
    const game = race(go(start()), { a: {}, b: { rows: 0 } })
    expect(game.skating!.round).toBe(2)
    const late = 4 * (GRACE + RISE)
    expect(game.skating!.totals).toEqual({ a: TRACK * GLIDE, b: TRACK * GLIDE + late })
    expect(TRACK * GLIDE + late).toBeLessThan(ROUND_LIMIT)
    expect(view(game, undefined, now).skating).toMatchObject({ stage: 'countdown', remaining: COUNTDOWN })
  })

  // #1218: poäng efter tiden i varje omgång. En minut ger 80 till 20, och en krasch kostar bara tid (#1399).
  // Ägaren 2027-01-01: ”Minst 2 åk, fler när man är många”. Ersätter sex omgångar (#1052).
  it('två spelare åker två omgångar, sedan vinner den med flest poäng på tid', () => {
    let game = start()
    for (let round = 1; round <= 2; round++) {
      expect(game.skating!.round).toBe(round)
      game = race(go(game), { a: {}, b: { rows: 1 } })
    }
    expect(game.skating!.finished).toBe(true)
    expect(game.summary).toBe('outcome')
    // 100 att börja med i Bara minispel (#1021). Två åk på 30 sekunder ger i snitt 50 poäng (#1242).
    // Tre krascher kostar drygt tolv sekunder: 42,6 sekunder ger 38.
    expect(game.coins).toEqual({ a: 150, b: 138 })
    expect(view(game, undefined, now).skating!.results!.map(r => [r.seat, r.place])).toEqual([[1, 1], [2, 2]])
  })

  it('bland dem som kraschat går den med färre krascher före', () => {
    let game = start()
    for (let round = 1; round <= 2; round++) game = race(go(game), { a: { rows: 0 }, b: { rows: 1 } })
    expect(view(game, undefined, now).skating!.results!.map(r => r.seat)).toEqual([2, 1])
  })

  it('en frånkopplad väntas inte in', () => {
    let game = go(start())
    for (let t = 250; game.skating!.skaters.a!.ms === undefined; t += 250) {
      game = until(game, t, ['a'])
      if (game.skating!.round > 1) break
      const { ahead } = mine(game)
      game = ahead && ahead.in <= 750 ? skate(game, 'a', right(ahead)) : skate(game, 'a', 'push')
    }
    // Den andra har inte hunnit i mål när omgången slutar.
    game = until(game, now - game.skating!.start + 5000, ['a'])
    expect(game.skating!.round).toBe(2)
    expect(game.skating!.totals.b).toBe(ROUND_LIMIT)
  })

  it('ett nätavbrott pausar: klockan, nissen och rörelserna stannar', () => {
    let game = until(go(start()), 2000)
    const begun = game.skating!.start
    game = run(game, { type: 'drop' })
    now += 10000
    expect(skatingCloses(game.skating!)).toBe(Infinity)
    game = skate(game, 'a', 'push')
    expect(mine(game).pos).toBe(2)
    game = run(game, { type: 'resume', player: 'a' })
    game = run(game, { type: 'resume', player: 'b' })
    expect(game.skating!.start).toBe(begun + 10000)
    expect(mine(game).pos).toBe(2)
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

// Ägaren 2027-01-01 (#1398): högst två åker samtidigt. Ersätter heat om två till fem (#1052). Minst 2 omgångar, fler när man är
// många, och alla får åka lika många gånger. Går det inte jämnt ut åker en ensam i sista heatet.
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
      expect(tv).toMatchObject({ round: raced.length + 1, rounds: game.skating!.heats.length })
      raced.push(tv.racers.map(r => r.seat))
      now = game.skating!.start + ROUND_LIMIT
      game = play(game, { type: 'timeout' }, all(who))!
    }
    return { raced, game }
  }

  it.each(Array.from({ length: 29 }, (_, i) => i + 2))('%i spelare: högst två i taget och alla åker lika många gånger', count => {
    const { raced, game } = race(count)
    // Två åk var under tolv spelare, annars ett per varv (#1288).
    expect(raced).toHaveLength(count < 12 ? count : Math.ceil(count / 2))
    expect(raced.slice(0, -1).every(heat => heat.length === 2)).toBe(true)
    expect([1, 2]).toContain(raced.at(-1)!.length)
    for (const heat of raced) {
      expect(new Set(heat).size).toBe(heat.length)
    }
    const times = many(count).map((_, i) => raced.filter(heat => heat.includes(i + 1)).length)
    expect(new Set(times).size).toBe(1)
    expect(times[0]).toBeGreaterThanOrEqual(1)
    expect(times[0]).toBe(count < 12 ? 2 : 1)
    // Lika många åk, så att de sammanlagda tiderna går att jämföra. Alla får ett resultat.
    expect(view(game, undefined, now).skating!.results!.map(r => r.ms)).toEqual(Array(count).fill((TRACK * GLIDE + 4 * (GRACE + RISE)) * times[0]!))
  })

  it('den som väntar får veta sin omgång och kan inte flytta sig', () => {
    const who = many(10)
    let game = start(who)
    expect(view(game, 'p1', now).skating).toMatchObject({ me: { seat: 1 }, turn: 1 })
    expect(view(game, 'p5', now).skating!.me).toBeUndefined()
    expect(view(game, 'p5', now).skating!.turn).toBe(3)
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

})

// Ägaren 2026-12-28 (#1159): ”strecket hoppa över och under måste komma i god tid”.
describe('gott om tid före hindren', () => {
  it('skären tar aldrig nissen närmare ett hinder än att beskedet hinner synas', () => {
    let game = go(start())
    for (let i = 0; i < 3; i++) {
      now += PUSH_GAP
      game = skate(game, 'a', 'push')
      expect(mine(game).ahead!.in).toBeGreaterThanOrEqual(WARN)
    }
    expect(EARLY).toBeGreaterThanOrEqual(2500)
    // Ägaren 2026-12-28: ”framförallt hoppa och ducka är svårt”. Den som rör sig när skylten kommer, eller lite sent, klarar sig.
    expect(EARLY).toBeGreaterThanOrEqual(WARN + 500)
    expect(GRACE).toBeGreaterThanOrEqual(1200)
  })
})

describe('diagonala skär', () => {
  it('tar nissen dubbelt så långt som ett vanligt, men aldrig närmare hindret', () => {
    let game = go(start())
    now += PUSH_GAP
    game = play(game, { type: 'skate', moves: [{ player: 'a', move: 'sprint', at: now }] }, context())!
    expect(mine(game).pos).toBeCloseTo(2.25)
    expect(game.skating!.skaters.a!.act?.move).toBe('push')
    now += PUSH_GAP
    game = play(game, { type: 'skate', moves: [{ player: 'a', move: 'sprint', at: now }] }, context())!
    expect(mine(game).pos).toBe(3)
  })
})

describe('den som har kraschat', () => {
  it('kan inte röra sig medan den ligger ner, och beskedet följer inte med till nästa omgång', () => {
    let game = until(go(start()), 6 * GLIDE + GRACE + 1000)
    const { pos, lane } = mine(game)
    for (const move of ['push', 'left', 'right', 'jump'] as const) game = skate(game, 'a', move)
    expect(mine(game)).toMatchObject({ pos, lane, out: { ms: 6 * GLIDE } })
    game = until(game, ROUND_LIMIT)
    expect(game.skating!.round).toBe(2)
    expect(mine(game).out).toBeUndefined()
  })
})

// Ägaren 2026-12-28 (#1159): man övar före Redo, och efter sista Redo kommer en kort nedräkning.
describe('nedräkningen efter Redo', () => {
  it('är lika kort före första rundan som före de andra', () => {
    expect(FIRST_COUNTDOWN).toBe(COUNTDOWN)
  })
})
