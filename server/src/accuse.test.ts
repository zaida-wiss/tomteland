import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Game } from './engine.js'

// Testgräns (#324): play() och view() för Misstänkt-knappen. Uppdragen läggs in direkt i spelets tillstånd.
const players = ['a', 'b', 'c']
const context = { now: 1000, online: players }
const run = (game: Game, command: Parameters<typeof play>[1]) => {
  const next = play(game, command, context)
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
// De tre minuterna efter minispelet på första platsen, med 100 tomtepengar var.
function waiting(missions: Game['missions'] = {}): Game {
  let game = run(newGame(), { type: 'start', players })
  game = run(game, { type: 'host', action: 'introdone' })
  // Förbi resultatlistan (#760) och skärmen med vad som har hänt (#946).
  game = run(game, { type: 'host', action: 'skip' })
  game = run(game, { type: 'host', action: 'skip' })
  game = run(game, { type: 'host', action: 'skip' })
  for (const player of players) game = run(game, { type: 'ready', phase: game.phase, player })
  // Minispelet, utfallet och resultatlistan (#760). Därefter öppnar fönstret efter minispelet.
  for (let step = 0; step < 3; step++) game = run(game, { type: 'host', action: 'skip' })
  expect(game.wait).toBeDefined()
  return { ...game, coins: { a: 100, b: 100, c: 100 }, missions }
}
const accuse = (game: Game, player: string, seat: number) => play(game, { type: 'accuse', player, target: seat }, context)
const active = { b: [{ id: 'm', task: 3 }] }
// Går förbi väntan, redo, minispelet och väntan efter, tills gruppen lämnar platsen.
function leavePlace(game: Game): Game {
  const phase = game.phase
  for (let step = 0; step < 20 && game.phase === phase; step++) {
    if (game.ready) game = players.reduce((next, player) => play(next, { type: 'ready', phase, player }, context) ?? next, game)
    else game = play(game, { type: 'host', action: 'skip' }, context)
      ?? play(players.reduce((next, player) => play(next, { type: 'done', player }, context) ?? next, game), { type: 'next', player: 'a' }, context)!
  }
  expect(game.phase).not.toBe(phase)
  return game
}

describe('Misstänkt', () => {
  it('kostar 50, en gång per spelare och plats, och dubbeltryck debiterar inte igen', () => {
    const once = accuse(waiting(), 'a', 2)!
    expect(once.coins).toMatchObject({ a: 50 })
    expect(accuse(once, 'a', 2)).toBeUndefined()
    expect(accuse(once, 'a', 3)).toBeUndefined()
    expect(accuse(once, 'c', 2)).toBeDefined()
  })

  it('går inte med för lågt saldo, mot sig själv, mot ingen, under paus eller utanför de tre minuterna', () => {
    const game = waiting()
    expect(accuse({ ...game, coins: { a: 49 } }, 'a', 2)).toBeUndefined()
    expect(accuse(game, 'a', 1)).toBeUndefined()
    expect(accuse(game, 'a', 9)).toBeUndefined()
    expect(accuse(game, 'x', 2)).toBeUndefined()
    expect(accuse({ ...game, paused: true }, 'a', 2)).toBeUndefined()
    expect(accuse({ ...game, wait: undefined }, 'a', 2)).toBeUndefined()
    expect(accuse({ ...game, left: ['b'] }, 'a', 2)).toBeUndefined()
  })

  it('ett aktiverat uppdrag misslyckas, och bara den som tryckte först får 100 när platsen lämnas', () => {
    let game = accuse(waiting(active), 'a', 2)!
    expect(game.missions!.b[0]).toMatchObject({ failed: true })
    game = accuse(game, 'c', 2)!
    expect(game.coins).toMatchObject({ a: 50, c: 50 })
    game = leavePlace(game)
    expect(game.coins).toMatchObject({ a: 150, c: 50 })
  })

  it('ett uppdrag som inte är aktiverat räknas inte och ligger kvar', () => {
    let game = accuse(waiting({ b: [{ id: 'm' }] }), 'a', 2)!
    expect(game.missions!.b).toEqual([{ id: 'm' }])
    game = leavePlace(game)
    expect(game.coins).toMatchObject({ a: 50 })
    expect(game.missions!.b).toEqual([{ id: 'm' }])
  })

  it('ett tryck före det att uppdraget togs räknas inte', () => {
    let game = accuse(waiting({ b: [{ id: 'm' }] }), 'a', 2)!
    game = run(game, { type: 'mission', player: 'b', id: 'm' })
    expect(game.missions!.b[0]).not.toHaveProperty('failed')
    expect(leavePlace(game).coins).toMatchObject({ a: 50 })
  })

  it('utfallet syns inte för någon före avslöjandet', () => {
    const game = waiting(active)
    const hit = accuse(game, 'a', 2)!
    const miss = accuse({ ...game, missions: { b: [{ id: 'm' }] } }, 'a', 2)!
    const withoutText = (game: Game, player?: string) => JSON.stringify({ ...view(game, player, context.now), missions: undefined })
    for (const player of ['a', 'b', 'c', undefined]) expect(JSON.parse(withoutText(hit, player))).toEqual(JSON.parse(withoutText(miss, player)))
    expect(view(hit, 'b', context.now).missions).toEqual(view(game, 'b', context.now).missions)
  })

  it('mobilen får veta vad det kostar, om det går och vem man har pekat ut', () => {
    const game = waiting()
    expect(view(game, 'a', context.now).accuse).toEqual({ price: 50, coins: 100, open: true })
    expect(view({ ...game, coins: {} }, 'a', context.now).accuse).toEqual({ price: 50, coins: 0, open: false })
    expect(view(accuse(game, 'a', 2)!, 'a', context.now).accuse).toEqual({ price: 50, coins: 50, open: false, target: 2 })
    expect(view(game, undefined, context.now).accuse).toBeUndefined()
    expect(view({ ...game, wait: undefined }, 'a', context.now).accuse).toBeUndefined()
  })
})
