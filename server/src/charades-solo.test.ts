import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Game } from './engine.js'

// Testgräns: play() och view() för julcharader med 2 och 3 spelare (#577, julcharader.md "Lag och omgångar").
const three = ['a', 'b', 'c']
const ctx = (now: number, online: string[] = three) => ({ now, online })

function started(players: string[], traits?: Record<string, number[]>): Game {
  let game = play(newGame(), { type: 'start', players })!
  for (const player of players) game = play(game, { type: 'done', player })!
  const context = ctx(1000, players)
  game = play(game, { type: 'next', player: players[0] }, context)!
  // Förbi resultatlistan (#760) och skärmen med vad som har hänt (#946).
  game = play(game, { type: 'host', action: 'skip' }, context)!
  game = play(game, { type: 'host', action: 'skip' }, context)!
  game = play(game, { type: 'host', action: 'skip' }, context)!
  game = play(game, { type: 'host', action: 'skip' }, context)!
  if (traits) game = { ...game, traits }
  for (const player of players) game = play(game, { type: 'ready', phase: game.phase, player }, context)!
  return game
}

const actorOf = (game: Game, players: string[], now: number) => players[view(game, undefined, now).minigame!.actor - 1]

// En charad: `guesser` trycker på rätt kort när klockan går, eller ingen gissar och tiden löper ut.
function turn(game: Game, now: number, players: string[], guesser?: string) {
  if (guesser) {
    const actor = actorOf(game, players, now)
    now += 13000
    const card = view(game, guesser, now).minigame!.cards!.find(c => c.text === view(game, actor, now).minigame!.prompt)!.id
    return { game: play(game, { type: 'charadeguess', phase: game.phase, player: guesser, card }, ctx(now, players))!, now }
  }
  now += 148000
  return { game: play(game, { type: 'timeout' }, ctx(now, players))!, now }
}

describe('julcharader med två och tre spelare', () => {
  it('spelar sex charader, två var, där alla andra gissar', () => {
    let game = started(three)
    let now = 1000
    const actors: string[] = []
    for (let number = 1; number <= 6; number++) {
      const actor = actorOf(game, three, now)
      actors.push(actor)
      expect(view(game, undefined, now).minigame).toMatchObject({ solo: true, turn: number, turns: 6, finished: false })
      expect(view(game, actor, now).minigame!.guessers).toEqual([1, 2, 3].filter(seat => three[seat - 1] !== actor))
      ;({ game, now } = turn(game, now, three))
    }
    expect(actors).toEqual(['a', 'b', 'c', 'a', 'b', 'c'])
    expect(view(game).minigame!.finished).toBe(true)
  })

  it('ger poäng och 50 tomtepengar direkt till både den som visar och den som gissade rätt först', () => {
    let game = started(three)
    let now = 1000
    // a visar: b gissar. b visar: a gissar. c visar: a gissar. Därefter gissar ingen.
    ;({ game, now } = turn(game, now, three, 'b'))
    expect(view(game).minigame!.scores).toEqual([1, 1, 0])
    expect(game.coins).toEqual({ a: 50, b: 50 })
    ;({ game, now } = turn(game, now, three, 'a'))
    ;({ game, now } = turn(game, now, three, 'a'))
    expect(view(game).minigame!.scores).toEqual([3, 2, 1])
    for (let rest = 0; rest < 3; rest++) ({ game, now } = turn(game, now, three))
    expect(game.coins).toEqual({ a: 150, b: 100, c: 50 })
    expect(view(game).minigame).toMatchObject({ finished: true, winners: [1], payouts: [150, 100, 50] })
    // Utdelningen sker en gång.
    expect(play(game, { type: 'timeout' }, ctx(now + 200000)) ?? game).toMatchObject({ coins: { a: 150, b: 100, c: 50 } })
  })

  it('delar segern vid lika, utan utslag och utan någon pott i slutet', () => {
    let game = started(three)
    let now = 1000
    ;({ game, now } = turn(game, now, three, 'b'))
    for (let rest = 0; rest < 5; rest++) ({ game, now } = turn(game, now, three))
    expect(game.coins).toEqual({ a: 50, b: 50 })
    expect(view(game).minigame).toMatchObject({ finished: true, winners: [1, 2] })
    expect(view(game).minigame).not.toHaveProperty('playoff')
  })

  it('ger två spelare fyra charader och alltid 50 var för en rätt gissning', () => {
    const two = ['a', 'b']
    let game = started(two)
    let now = 1000
    for (let number = 1; number <= 4; number++) {
      expect(view(game, undefined, now).minigame).toMatchObject({ turn: number, turns: 4 })
      ;({ game, now } = turn(game, now, two, number === 1 ? two[1] : undefined))
    }
    expect(game.coins).toEqual({ a: 50, b: 50 })
  })

  it('låter även den som inte gärna står i centrum visa', () => {
    let game = started(three, { a: [0, 0, 0, 0, 0], b: [0, 0, 0, 0, 0], c: [0, 0, 0, 0, 0] })
    let now = 1000
    const actors: string[] = []
    for (let number = 0; number < 6; number++) {
      actors.push(actorOf(game, three, now))
      ;({ game, now } = turn(game, now, three))
    }
    expect(actors.filter(actor => actor === 'a')).toHaveLength(2)
  })

  it('fortsätter med de andra när någon lämnar, och den som lämnat får ingen andel', () => {
    let game = started(three)
    game = play(game, { type: 'leave', player: 'a' }, ctx(2000, ['b', 'c']))!
    let now = 3000
    const actors: string[] = []
    while (!view(game).minigame!.finished) {
      actors.push(actorOf(game, three, now))
      const context = ctx(now + 148000, ['b', 'c'])
      game = play(game, { type: 'timeout' }, context)!
      now = context.now
    }
    expect(actors).toEqual(['b', 'c', 'b', 'c'])
    expect(game.coins?.a).toBeUndefined()
  })
})
