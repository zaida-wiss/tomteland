import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Game } from './engine.js'

// Testgräns: play() och view() för julcharader med lag (#554, regler i julcharader.md "Lag och omgångar").
// Lagen slumpas, så testerna läser indelningen ur vyn i stället för att förutsätta den.
const names = ['a', 'b', 'c', 'd', 'e', 'f']

function started(players: string[]): { game: Game, now: number } {
  let game = play(newGame(), { type: 'start', players })!
  for (const player of players) game = play(game, { type: 'done', player })!
  const context = { now: 1000, online: players }
  game = play(game, { type: 'next', player: players[0] }, context)!
  // Would you rather och det tre minuter långa fönstret före minispelet hoppas över.
  game = play(game, { type: 'host', action: 'skip' }, context)!
  game = play(game, { type: 'host', action: 'skip' }, context)!
  for (const player of players) game = play(game, { type: 'ready', phase: game.phase, player }, context)!
  return { game, now: 1000 }
}

const ctx = (now: number, online: string[] = names) => ({ now, online })

function actorOf(game: Game, now: number, players: string[]) {
  const seat = view(game, undefined, now).minigame!.actor!
  return players[seat - 1]
}

// Den som visar gissas rätt av en lagkamrat (award) eller ingen gissar och tiden löper ut.
function playTurn(game: Game, now: number, players: string[], correct: boolean) {
  const actor = actorOf(game, now, players)
  if (correct) {
    const guesser = view(game, actor, now).minigame!.guessers![0]
    game = play(game, { type: 'award', phase: game.phase, player: actor, winner: guesser }, ctx(now + 1000, players))!
    now += 11000
    return { game: play(game, { type: 'timeout' }, ctx(now, players))!, now }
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
    [6, [2, 2, 2]]
  ])('delar in %i spelare i lag som TV:n visar före start', (count, sizes) => {
    const players = names.slice(0, count)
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
    expect(play(game, { type: 'award', phase: game.phase, player: actor, winner: outsider }, ctx(now + 1000))).toBeUndefined()
  })

  it('spelar sex omgångar i ordningen lag 1, 2, 3, 1, 2, 3 och delar 300 tomtepengar till vinnarlaget', () => {
    let { game, now } = started(names)
    const seen: number[] = []
    let winning: number | undefined
    for (let turn = 1; turn <= 6; turn++) {
      const team = teamOf(game, actorOf(game, now, names), now)
      seen.push(team)
      winning ??= team
      ;({ game, now } = playTurn(game, now, names, team === winning))
      expect(view(game).minigame!.finished).toBe(turn === 6)
    }
    expect(seen).toEqual([1, 2, 3, 1, 2, 3])
    expect(seen.filter(team => team === winning)).toHaveLength(2)
    const teams = view(game).minigame!.teams!
    const winners = teams[winning! - 1].map(seat => names[seat - 1])
    expect(winners.map(player => game.coins?.[player])).toEqual([150, 150])
    expect(Object.keys(game.coins ?? {}).sort()).toEqual([...winners].sort())
    expect(view(game).minigame).toMatchObject({ winners: [winning], scores: expect.any(Array) })
    expect(view(game).minigame!.payouts).toEqual(names.map(p => (winners.includes(p) ? 150 : 0)))
  })

  it('ger samma utdelning en gång, även när tillståndet läses på nytt', () => {
    let { game, now } = started(names)
    const teamOne = teamOf(game, actorOf(game, now, names), now)
    for (let turn = 1; turn <= 6; turn++) {
      const team = teamOf(game, actorOf(game, now, names), now)
      ;({ game, now } = playTurn(game, now, names, team === teamOne))
    }
    const paid = game.coins
    expect(paid).toBeDefined()
    // Pausa och omstart läser om tillståndet utan att betala igen.
    const paused = play(game, { type: 'host', action: 'pause' }, ctx(now + 60000))!
    const resumed = play(paused, { type: 'host', action: 'resume' }, ctx(now + 61000))!
    expect(resumed.coins).toEqual(paid)
  })

  it('avrundar utdelningen nedåt när vinnarlaget har tre medlemmar', () => {
    const five = names.slice(0, 5)
    let { game, now } = started(five)
    const teamOne = teamOf(game, actorOf(game, now, five), now)
    while (!view(game).minigame!.finished) {
      const team = teamOf(game, actorOf(game, now, five), now)
      ;({ game, now } = playTurn(game, now, five, team === teamOne))
    }
    const winners = view(game).minigame!.teams![teamOne - 1]
    const share = Math.floor(250 / winners.length)
    for (const seat of winners) expect(game.coins?.[five[seat - 1]]).toBe(share)
  })

  it('fortsätter laget när någon lämnar, och hoppar över omgångar för ett lag utan kvar', () => {
    let { game, now } = started(names)
    const actor = actorOf(game, now, names)
    const actorTeam = teamOf(game, actor, now)
    const partner = view(game, actor, now).minigame!.guessers![0]
    const partnerName = names[partner - 1]
    game = play(game, { type: 'leave', player: partnerName }, ctx(now + 1000))!
    now += 1000
    expect(view(game).minigame!.finished).toBe(false)
    let turns = 0
    const teamsSeen: number[] = []
    while (!view(game).minigame!.finished) {
      teamsSeen.push(teamOf(game, actorOf(game, now, names), now))
      turns++
      ;({ game, now } = playTurn(game, now, names, false))
    }
    expect(turns).toBe(4)
    expect(teamsSeen).not.toContain(actorTeam)
  })
})
