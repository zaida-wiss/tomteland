import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Game } from './engine.js'

// Testgräns: play() och view() för julcharader med lag (#554, regler i julcharader.md "Lag och omgångar").
// Lagen slumpas, så testerna läser indelningen ur vyn i stället för att förutsätta den.
const names = ['a', 'b', 'c', 'd', 'e', 'f']
// Nio spelare ger tre lag (#771). Fler än sex ger tre lag, så tretal används där det behövs.
const nine = [...names, 'g', 'h', 'i']

function started(players: string[], traits?: Record<string, number[]>): { game: Game, now: number } {
  let game = play(newGame(), { type: 'start', players })!
  for (const player of players) game = play(game, { type: 'done', player })!
  const context = { now: 1000, online: players }
  game = play(game, { type: 'next', player: players[0] }, context)!
  // Would you rather och det tre minuter långa fönstret före minispelet hoppas över.
  // Förbi resultatlistan (#760) och skärmen med vad som har hänt (#946).
  game = play(game, { type: 'host', action: 'skip' }, context)!
  game = play(game, { type: 'host', action: 'skip' }, context)!
  game = play(game, { type: 'host', action: 'skip' }, context)!
  game = play(game, { type: 'host', action: 'skip' }, context)!
  // Poängen från Would you rather ligger bara internt. Tester som behöver dem sätter dem här (#555, #556).
  if (traits) game = { ...game, traits }
  for (const player of players) game = play(game, { type: 'ready', phase: game.phase, player }, context)!
  return { game, now: 1000 }
}

const ctx = (now: number, online: string[] = names) => ({ now, online })

function actorOf(game: Game, now: number, players: string[]) {
  const seat = view(game, undefined, now).minigame!.actor!
  return players[seat - 1]
}

// En lagkamrat trycker på rätt kort när klockan går, eller ingen gissar och tiden löper ut.
function rightTap(game: Game, now: number, players: string[]) {
  const actor = actorOf(game, now, players)
  const guesser = players[view(game, actor, now).minigame!.guessers![0] - 1]
  const card = view(game, guesser, now).minigame!.cards!.find(c => c.text === view(game, actor, now).minigame!.prompt)!.id
  return { type: 'charadeguess', phase: game.phase, player: guesser, card } as const
}

function playTurn(game: Game, now: number, players: string[], correct: boolean) {
  if (correct) {
    now += 13000
    return { game: play(game, rightTap(game, now, players), ctx(now, players))!, now }
  }
  now += 148000
  return { game: play(game, { type: 'timeout' }, ctx(now, players))!, now }
}

function teamOf(game: Game, player: string, now: number) {
  return view(game, player, now).minigame!.team!
}

describe('lag i julcharader', () => {
  it.each([
    [4, [2, 2]],
    [5, [3, 2]],
    [6, [3, 3]],
    [8, [4, 4]],
    [9, [3, 3, 3]]
  ])('delar in %i spelare i lag som TV:n visar före start', (count, sizes) => {
    const players = nine.slice(0, count)
    const { game, now } = started(players)
    const teams = view(game, undefined, now).minigame!.teams!
    expect(teams.map(team => team.length)).toEqual(sizes)
    expect(teams.flat().sort((x, y) => x - y)).toEqual(players.map((_, i) => i + 1))
    for (const [index, team] of teams.entries()) {
      for (const seat of team) expect(view(game, players[seat - 1], now).minigame).toMatchObject({ team: index + 1 })
    }
  })

  it('spelar två omgångar per lag, ett lag i taget, och bara det egna laget gissar', () => {
    const { game, now } = started(names)
    const teams = view(game, undefined, now).minigame!.teams!
    const actor = actorOf(game, now, names)
    const guessers = view(game, actor, now).minigame!.guessers!
    const own = teams[teamOf(game, actor, now) - 1]
    expect(own).toEqual(expect.arrayContaining([...guessers, names.indexOf(actor) + 1]))
    expect(guessers.every(seat => own.includes(seat))).toBe(true)
    const outsider = teams.flat().find(seat => !own.includes(seat))!
    expect(play(game, { type: 'charadeguess', phase: game.phase, player: names[outsider - 1], card: 'family-01' }, ctx(now + 13000))).toBeUndefined()
  })

  it('spelar sex omgångar i ordningen lag 1, 2, 3, 1, 2, 3 och ger 50 per rätt gissning till hela laget', () => {
    let { game, now } = started(nine)
    const seen: number[] = []
    let winning: number | undefined
    for (let turn = 1; turn <= 6; turn++) {
      const team = teamOf(game, actorOf(game, now, nine), now)
      seen.push(team)
      winning ??= team
      ;({ game, now } = playTurn(game, now, nine, team === winning))
      expect(view(game).minigame!.finished).toBe(turn === 6)
    }
    expect(seen).toEqual([1, 2, 3, 1, 2, 3])
    expect(seen.filter(team => team === winning)).toHaveLength(2)
    const teams = view(game).minigame!.teams!
    const winners = teams[winning! - 1].map(seat => nine[seat - 1])
    expect(winners.map(player => game.coins?.[player])).toEqual([100, 100, 100])
    expect(Object.keys(game.coins ?? {}).sort()).toEqual([...winners].sort())
    expect(view(game).minigame).toMatchObject({ winners: [winning], scores: expect.any(Array) })
    expect(view(game).minigame!.payouts).toEqual(nine.map(p => (winners.includes(p) ? 100 : 0)))
  })

  it('ger samma utdelning en gång, även när tillståndet läses på nytt', () => {
    let { game, now } = started(nine)
    const teamOne = teamOf(game, actorOf(game, now, nine), now)
    for (let turn = 1; turn <= 6; turn++) {
      const team = teamOf(game, actorOf(game, now, nine), now)
      ;({ game, now } = playTurn(game, now, nine, team === teamOne))
    }
    const paid = game.coins
    expect(paid).toBeDefined()
    // Pausa och omstart läser om tillståndet utan att betala igen.
    const paused = play(game, { type: 'host', action: 'pause' }, ctx(now + 60000))!
    const resumed = play(paused, { type: 'host', action: 'resume' }, ctx(now + 61000))!
    expect(resumed.coins).toEqual(paid)
  })

  it('ger var och en 50 per rätt gissning oavsett hur stort laget är', () => {
    const five = names.slice(0, 5)
    let { game, now } = started(five)
    const teamOne = teamOf(game, actorOf(game, now, five), now)
    while (!view(game).minigame!.finished) {
      const team = teamOf(game, actorOf(game, now, five), now)
      ;({ game, now } = playTurn(game, now, five, team === teamOne))
    }
    const winners = view(game).minigame!.teams![teamOne - 1]
    for (const seat of winners) expect(game.coins?.[five[seat - 1]]).toBe(100)
  })

  it('fortsätter laget när någon lämnar, så att båda lagen spelar sina fyra omgångar', () => {
    let { game, now } = started(names)
    const actor = actorOf(game, now, names)
    const partner = view(game, actor, now).minigame!.guessers![0]
    game = play(game, { type: 'leave', player: names[partner - 1] }, ctx(now + 1000))!
    now += 1000
    expect(view(game).minigame!.finished).toBe(false)
    let turns = 0
    const teamsSeen: number[] = []
    while (!view(game).minigame!.finished) {
      teamsSeen.push(teamOf(game, actorOf(game, now, names), now))
      turns++
      // Lag 1 gissar rätt, så att det inte blir lika och inget utslag.
      ;({ game, now } = playTurn(game, now, names, teamsSeen.at(-1) === 1))
    }
    expect(turns).toBe(4)
    expect(teamsSeen.filter(team => team === 1)).toHaveLength(2)
    expect(teamsSeen.filter(team => team === 2)).toHaveLength(2)
  })

  it('hoppar över omgångarna för ett lag som bara har en kvar', () => {
    const four = names.slice(0, 4)
    let { game, now } = started(four)
    const actor = actorOf(game, now, four)
    const actorTeam = teamOf(game, actor, now)
    const partner = view(game, actor, now).minigame!.guessers![0]
    game = play(game, { type: 'leave', player: four[partner - 1] }, ctx(now + 1000, four))!
    now += 1000
    const teamsSeen: number[] = []
    while (!view(game).minigame!.finished) {
      teamsSeen.push(teamOf(game, actorOf(game, now, four), now))
      ;({ game, now } = playTurn(game, now, four, false))
    }
    expect(teamsSeen.length).toBe(2)
    expect(teamsSeen).not.toContain(actorTeam)
  })
})

describe('50 till hela laget direkt (#905)', () => {
  // Den som visar och lagkamraterna, som platser.
  function guessed(players = names) {
    const { game, now } = started(players)
    const actor = actorOf(game, now, players)
    const own = view(game, undefined, now).minigame!.teams![teamOf(game, actor, now) - 1].map(seat => players[seat - 1])
    return { ...playTurn(game, now, players, true), actor, own }
  }

  it('ger varje lagmedlem, även den som visar, 50 direkt, och andra lag inget', () => {
    const { game, now, actor, own } = guessed()
    expect(own).toContain(actor)
    expect(view(game).minigame!.finished).toBe(false)
    expect(game.coins).toEqual(Object.fromEntries(own.map(player => [player, 50])))
    expect(view(game, undefined, now).minigame!.payouts).toEqual(names.map(player => own.includes(player) ? 50 : 0))
    expect(view(game, actor, now).minigame!.balance).toBe(50)
  })

  it('delar inte ut igen vid ett nytt tryck, en omladdning eller en återanslutning', () => {
    const { game, now, actor } = guessed()
    const again = play(game, { type: 'timeout' }, ctx(now)) ?? game
    const late = play(again, { type: 'charadeguess', phase: game.phase, player: actor, card: 'family-01' }, ctx(now)) ?? again
    const offline = play(late, { type: 'sync' }, ctx(now, names.slice(1))) ?? late
    expect((play(offline, { type: 'sync' }, ctx(now + 1000)) ?? offline).coins).toEqual(game.coins)
  })

  it('tar inte tillbaka poängen när TV:n hoppar över resten, eller för de kvarvarande när någon lämnar', () => {
    const { game, now, own } = guessed()
    const skipped = play(game, { type: 'host', action: 'skip' }, ctx(now))!
    expect(skipped.coins).toEqual(game.coins)
    expect(view(skipped).minigame!.payouts).toEqual(view(game).minigame!.payouts)
    const left = play(game, { type: 'leave', player: own[0] }, ctx(now))!
    for (const player of own.slice(1)) expect(left.coins?.[player]).toBe(50)
  })

  it('ger den som har lämnat inget för senare gissningar', () => {
    const now = 1000
    let { game } = started(names)
    const actor = actorOf(game, now, names)
    const partner = names[view(game, actor, now).minigame!.guessers![0] - 1]
    game = play(game, { type: 'leave', player: partner }, ctx(now + 1000))!
    ;({ game } = playTurn(game, now + 1000, names, true))
    expect(game.coins?.[partner]).toBeUndefined()
    expect(game.coins?.[actor]).toBe(50)
  })
})

describe('turer i lagspel', () => {
  it.each([4, 6])('visar uppdraget bara för den som visar, bland %i spelare', count => {
    const players = names.slice(0, count)
    const { game, now } = started(players)
    const actor = actorOf(game, now, players)
    for (const player of [undefined, ...players]) {
      expect(!!view(game, player, now).minigame!.prompt).toBe(player === actor)
    }
  })

  // Mobilen behöver se att en ny omgång har börjat, så att uppdraget döljs tills man är redo.
  it('numrerar omgångarna i vyn', () => {
    let { game, now } = started(nine)
    expect(view(game, undefined, now).minigame).toMatchObject({ turn: 1, turns: 6 })
    ;({ game, now } = playTurn(game, now, nine, false))
    expect(view(game, undefined, now).minigame).toMatchObject({ turn: 2, turns: 6 })
  })

  it('fryser nästa omgång direkt när den börjar under paus', () => {
    const { now, ...start } = started(names)
    let { game } = start
    game = play(game, { type: 'host', action: 'pause' }, ctx(now))!
    game = play(game, { type: 'leave', player: actorOf(game, now, names) }, ctx(now))!
    expect(view(game, undefined, now).minigame).toMatchObject({ finished: false, turn: 2 })
    expect(view(game, undefined, now + 60000).minigame).toMatchObject({ countdown: 3000, remaining: 120000 })
  })

  // TV:ns knapp heter Hoppa över minispelet. Då slutar alla omgångar, utan utdelning, liksom i spel utan lag.
  it('avslutar hela lagspelet utan utdelning när TV:n hoppar över minispelet', () => {
    const { now, ...start } = started(names)
    let { game } = start
    game = play(game, { type: 'host', action: 'skip' }, ctx(now))!
    expect(view(game).minigame).toMatchObject({ finished: true })
    expect(view(game).minigame).not.toHaveProperty('winners')
    expect(game.coins).toBeUndefined()
    // Förbi utfallet och resultatlistan (#760).
    game = play(game, { type: 'host', action: 'skip' }, ctx(now))!
    game = play(game, { type: 'host', action: 'skip' }, ctx(now))!
    expect(view(game, undefined, now).wait).toMatchObject({ after: true })
  })
})

// Spelar klart alla lagomgångar och går vidare till nästa rundas julcharad med de spelare som är anslutna.
function nextCharade(game: Game, now: number, players: string[], online: string[]) {
  // Lag 1 gissar rätt, så att det inte blir lika och inget utslag.
  while (!view(game).minigame!.finished) {
    ;({ game, now } = playTurn(game, now, players, teamOf(game, actorOf(game, now, players), now) === 1))
  }
  // Förbi utfallet, resultatlistan (#760) och väntan efter minispelet.
  for (let step = 0; step < 3; step++) game = play(game, { type: 'host', action: 'skip' }, ctx(now, players))!
  for (const player of online) game = play(game, { type: 'done', player })!
  game = play(game, { type: 'next', player: online[0] }, ctx(now, online))!
  game = play(game, { type: 'host', action: 'skip' }, ctx(now, online))!
  for (const player of online) game = play(game, { type: 'ready', phase: game.phase, player }, ctx(now, online))!
  return { game, now }
}

describe('mellan omgångar och rundor', () => {
  it('lämnar inga lag kvar när nästa julcharad spelas utan lag', () => {
    const players = names.slice(0, 4)
    let { game, now } = started(players)
    game = play(game, { type: 'leave', player: 'd' }, ctx(now, players))!
    ;({ game, now } = nextCharade(game, now, players, ['a', 'b', 'c']))
    const tv = view(game, undefined, now).minigame!
    // Tre kvar spelar var för sig (#577): de gamla lagen och poängen är borta.
    expect(tv).toMatchObject({ finished: false, solo: true, turn: 1, turns: 6, scores: [0, 0, 0] })
    expect([...tv.teams!].flat().sort()).toEqual([1, 2, 3])
    for (const key of ['winners', 'payouts']) expect(tv).not.toHaveProperty(key)
  })

  it('upprepar ingen fras från förra rundans lagspel', () => {
    const players = names.slice(0, 4)
    let { game, now } = started(players)
    ;({ game, now } = nextCharade(game, now, players, players))
    // Fyra omgångar i förra rundan och den som just börjat.
    expect(new Set(game.minigame!.played).size).toBe(5)
  })

  // Frånkoppling pausar spelet (julcharader.md). Ett lag som väntar på sin tur förlorar den inte av det.
  it('pausar i stället för att hoppa över ett lag som tappat nätet', () => {
    const players = names.slice(0, 4)
    let { game, now } = started(players)
    const first = teamOf(game, actorOf(game, now, players), now)
    const other = view(game, undefined, now).minigame!.teams![2 - first]
    const online = players.filter(p => p !== players[other[0] - 1])
    game = play(game, { type: 'host', action: 'pause' }, ctx(now, players))!
    game = play(game, { type: 'leave', player: actorOf(game, now, players) }, ctx(now, online))!
    expect(view(game, undefined, now).minigame).toMatchObject({ finished: false, turn: 2, countdown: 3000, remaining: 120000 })
    expect(teamOf(game, players[other[1] - 1], now)).toBe(3 - first)

    ;({ game, now } = started(players))
    const starter = teamOf(game, actorOf(game, now, players), now)
    const waiting = view(game, undefined, now).minigame!.teams![2 - starter]
    const without = players.filter(p => p !== players[waiting[0] - 1])
    game = play(game, { type: 'timeout' }, ctx(now + 148000, without))!
    expect(view(game, undefined, now + 148000).minigame).toMatchObject({ finished: false, turn: 2 })
    expect(game.paused).toBe(true)
  })
})

// Stillsamma spelare (0 poäng för Extraversion) sprids mellan lagen och lottas inte så länge någon annan i laget är okej (#555, #556).
describe('stillsamma i lagspel', () => {
  // Extraversion är nummer tre i TRAITS. Fyra stillsamma och två som är okej med att visa, två lag om tre.
  const quiet = (players: string[], bold: string[]) => Object.fromEntries(
    players.map(p => [p, bold.includes(p) ? [0, 0, 1, 0, 0] : [0, 0, 0, 0, 0]])
  )
  const six = names
  const bold = ['e', 'f']

  it('sprider de stillsamma så jämnt som möjligt mellan lagen (#555)', () => {
    const { game, now } = started(six, quiet(six, bold))
    const teams = view(game, undefined, now).minigame!.teams!
    const quietPerTeam = teams.map(team => team.filter(seat => !bold.includes(six[seat - 1])).length)
    expect(Math.max(...quietPerTeam) - Math.min(...quietPerTeam)).toBeLessThanOrEqual(1)
    for (const team of teams) expect(team.some(seat => bold.includes(six[seat - 1]))).toBe(true)
  })

  it.each([1, 2, 3, 4, 5, 6])('lottar aldrig en stillsam först i ett lag som har en som är okej, körning %i (#556)', () => {
    const { game: start, now: startNow } = started(six, quiet(six, bold))
    const teams = view(start, undefined, startNow).minigame!.teams!
    let { game, now } = { game: start, now: startNow }
    const firstActors: Record<number, string> = {}
    while (!view(game).minigame!.finished) {
      const actor = actorOf(game, now, six)
      const team = teamOf(game, actor, now)
      firstActors[team] ??= actor
      // Lag 1 gissar rätt, så att det inte blir lika och inget utslag.
      ;({ game, now } = playTurn(game, now, six, team === 1))
    }
    for (const team of [1, 2]) {
      expect(bold).toContain(firstActors[team])
      expect(teams[team - 1].some(seat => bold.includes(six[seat - 1]))).toBe(true)
    }
  })
})


describe('utslag i julcharader (#511)', () => {
  /** Alla ordinarie omgångar gissas rätt, så att lagen slutar lika. */
  function tied(players: string[], turns: number) {
    let { game, now } = started(players)
    for (let turn = 0; turn < turns; turn++) ({ game, now } = playTurn(game, now, players, true))
    return { game, now }
  }
  const total = (game: Game) => Object.values(game.coins ?? {}).reduce((sum, amount) => sum + amount, 0)

  it('lika på förstaplatsen ger ett utslag, sammanlagt 60 sekunder, och inget utöver de rätta gissningarna', () => {
    const two = tied(names, 4)
    expect(view(two.game, undefined, two.now).minigame).toMatchObject({ finished: false, playoff: [1, 2], turn: 1, turns: 2, remaining: 30000 })
    expect(total(two.game)).toBe(4 * 3 * 50)
    const three = tied(nine, 6)
    expect(view(three.game, undefined, three.now).minigame).toMatchObject({ playoff: [1, 2, 3], turns: 3, remaining: 20000 })
  })

  it('rätta gissningar i utslaget ger också 50, och blir det lika görs ett nytt', () => {
    let { game, now } = tied(names, 4)
    for (let turn = 0; turn < 2; turn++) ({ game, now } = playTurn(game, now, names, true))
    expect(view(game, undefined, now).minigame).toMatchObject({ finished: false, playoff: [1, 2], turn: 1 })
    expect(total(game)).toBe(6 * 3 * 50)
    ;({ game, now } = playTurn(game, now, names, false))
    const second = teamOf(game, actorOf(game, now, names), now)
    ;({ game, now } = playTurn(game, now, names, true))
    expect(view(game, undefined, now).minigame).toMatchObject({ finished: true, winners: [second] })
    expect(total(game)).toBe(7 * 3 * 50)
  })

  it('bara de lag som delar förstaplatsen spelar utslaget', () => {
    let { game, now } = started(nine)
    // Lag 3 gissar aldrig rätt, de andra alltid.
    for (let turn = 0; turn < 6; turn++) {
      ;({ game, now } = playTurn(game, now, nine, teamOf(game, actorOf(game, now, nine), now) !== 3))
    }
    expect(view(game, undefined, now).minigame).toMatchObject({ playoff: [1, 2], turns: 2, remaining: 30000 })
    const seen: number[] = []
    for (let turn = 0; turn < 2; turn++) {
      seen.push(teamOf(game, actorOf(game, now, nine), now))
      ;({ game, now } = playTurn(game, now, nine, turn === 0))
    }
    expect(seen).toEqual([1, 2])
    expect(view(game, undefined, now).minigame).toMatchObject({ finished: true, winners: [1] })
    expect(total(game)).toBe(5 * 3 * 50)
  })
})
