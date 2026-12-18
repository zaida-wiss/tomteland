import { describe, expect, it } from 'vitest'
import { newGame, play, type Command, type Game } from './engine.js'

function run(game: Game | undefined, ...commands: Command[]) {
  for (const command of commands) {
    expect(game, JSON.stringify(command)).toBeDefined()
    game = play(game!, command)
  }
  return game
}

describe('start', () => {
  it('startar introduktionen med 2–4 spelare och avvisar fler eller färre', () => {
    expect(play(newGame(), { type: 'start', players: ['a'] })).toBeUndefined()
    expect(play(newGame(), { type: 'start', players: ['a', 'b', 'c', 'd', 'e'] })).toBeUndefined()
    const game = run(newGame(), { type: 'start', players: ['a', 'b'] })
    expect(game?.phase).toBe('intro')
    expect(play(game!, { type: 'start', players: ['a', 'b'] })).toBeUndefined()
  })
})

const started = () => run(newGame(), { type: 'start', players: ['a', 'b', 'c'] })!

describe('övergångar', () => {
  it('går vidare på första tryck först när alla spelare är klara', () => {
    let game = run(started(), { type: 'done', player: 'a' }, { type: 'done', player: 'b' })!
    expect(play(game, { type: 'next', player: 'a' })).toBeUndefined()
    game = run(game, { type: 'done', player: 'c' }, { type: 'next', player: 'b' })!
    expect(game.phase).toBe('round-1')
    expect(game.done).toEqual([])
    expect(play(game, { type: 'next', player: 'b' })).toBeUndefined()
  })

  it('går igenom introduktion, fem rundor och final men inte längre', () => {
    const finish = (game: Game) => run(game, ...['a', 'b', 'c'].map(player => ({ type: 'done', player }) as Command),
      { type: 'next', player: 'c' })!
    let game = started()
    const phases = [game.phase]
    while (game.phase !== 'final' && phases.length < 10) phases.push((game = finish(game)).phase)
    expect(phases).toEqual(['intro', 'round-1', 'round-2', 'round-3', 'round-4', 'round-5', 'final'])
    game = run(game, ...['a', 'b', 'c'].map(player => ({ type: 'done', player }) as Command))!
    expect(play(game, { type: 'next', player: 'a' })).toBeUndefined()
  })
})

describe('paus och återstart', () => {
  it('vilken spelare som helst pausar direkt och då stoppas klarmarkering och övergång', () => {
    const ready = run(started(), { type: 'done', player: 'a' }, { type: 'done', player: 'b' })!
    expect(play(newGame(), { type: 'pause', player: 'a' })).toBeUndefined()
    const paused = run(ready, { type: 'pause', player: 'c' })!
    expect(paused.paused).toBe(true)
    expect(play(paused, { type: 'done', player: 'c' })).toBeUndefined()
    expect(play(paused, { type: 'next', player: 'a' })).toBeUndefined()
    expect(play(paused, { type: 'pause', player: 'a' })).toBeUndefined()
    expect(paused.done).toEqual(['a', 'b'])
  })

  it.each([[2, 2], [3, 2], [4, 3]])('med %i spelare krävs %i Starta, och varje spelare räknas en gång', (count, needed) => {
    const players = ['a', 'b', 'c', 'd'].slice(0, count)
    let game = run(newGame(), { type: 'start', players }, { type: 'pause', player: 'a' })!
    expect(play(game, { type: 'resume', player: 'x' })).toBeUndefined()
    for (const player of players.slice(0, needed - 1)) game = run(game, { type: 'resume', player })!
    expect(play(game, { type: 'resume', player: players[0] })).toBeUndefined()
    expect(game.paused).toBe(true)
    game = run(game, { type: 'resume', player: players[needed - 1] })!
    expect(game.paused).toBe(false)
    expect(game.starters).toEqual([])
    expect(play(game, { type: 'resume', player: 'a' })).toBeUndefined()
    expect(run(game, { type: 'pause', player: 'b' })?.paused).toBe(true)
  })
})

describe('frivilligt utträde', () => {
  it('den som lämnat kan inte agera och behövs inte längre för att gå vidare', () => {
    let game = run(started(), { type: 'done', player: 'a' }, { type: 'done', player: 'b' })!
    game = run(game, { type: 'leave', player: 'c' })!
    expect(game.players).toEqual(['a', 'b', 'c'])
    for (const type of ['done', 'next', 'pause', 'resume', 'leave'] as const) {
      expect(play(game, { type, player: 'c' })).toBeUndefined()
    }
    expect(run(game, { type: 'next', player: 'a' })?.phase).toBe('round-1')
  })

  it('majoriteten räknas på kvarvarande och redan givna Starta kan räcka', () => {
    let game = run(newGame(), { type: 'start', players: ['a', 'b', 'c', 'd'] },
      { type: 'pause', player: 'a' }, { type: 'resume', player: 'a' }, { type: 'resume', player: 'd' })!
    expect(game.paused).toBe(true)
    game = run(game, { type: 'leave', player: 'd' })!
    expect(game.paused).toBe(true)
    game = run(game, { type: 'leave', player: 'c' })!
    expect(game.paused).toBe(true)
    expect(run(game, { type: 'resume', player: 'b' })?.paused).toBe(false)
    const fewer = run(newGame(), { type: 'start', players: ['a', 'b', 'c'] },
      { type: 'pause', player: 'a' }, { type: 'resume', player: 'a' }, { type: 'leave', player: 'c' })!
    expect(fewer.paused).toBe(true)
    expect(run(newGame(), { type: 'start', players: ['a', 'b', 'c', 'd'] }, { type: 'pause', player: 'a' },
      { type: 'resume', player: 'a' }, { type: 'resume', player: 'b' }, { type: 'leave', player: 'c' })?.paused).toBe(false)
  })
})
