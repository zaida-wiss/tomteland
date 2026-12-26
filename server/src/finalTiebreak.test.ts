import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'

// Testgräns (#852): play() och view(). Utslaget i finalen spelas som Gissa tiden: 30 sekunder är målet, 60 är gränsen.
const players = ['a', 'b', 'c']
const at = (now: number) => ({ now, online: players })
function run(game: Game, command: Command, now: number) {
  const next = play(game, command, at(now))
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}

// a och c ligger lika med rätt lösning. b har också rätt men mindre pengar.
function tied(): Game {
  let game = run(newGame(), { type: 'start', players }, 0)
  game = { ...game, phase: 'final', coins: { a: 30, b: 10, c: 30 }, finalClock: { stage: 'thinking', deadline: 1000 } }
  for (const player of players) game = run(game, { type: 'seal', player, guesses: [game.mystery!.solution] }, 500)
  return game
}
const redo = (game: Game, now: number) => game.timing!.participants.reduce((next, player) => run(next, { type: 'redo', player }, now), game)
// Alla trycker Redo vid 1000. Klockan startar 10 sekunder senare.
const START = 11000
const stop = (game: Game, player: string, seconds: number) => run(game, { type: 'stop', player }, START + seconds * 1000)

describe('utslag i finalen', () => {
  it('bara de lika spelarna spelar, och klockan startar först när de har tryckt Redo', () => {
    const game = tied()
    expect(game.winner).toBeUndefined()
    expect(game.timing!.participants).toEqual(['a', 'c'])
    expect(view(game, 'a', 600).timing).toMatchObject({ stage: 'ready', utslag: true, me: { redo: true } })
    expect(view(game, 'b', 600).timing!.me).toBeUndefined()
    expect(play(game, { type: 'redo', player: 'b' }, at(600))).toBeUndefined()
    expect(view(redo(game, 1000), undefined, 1000).timing).toMatchObject({ stage: 'countdown', countdown: 10000 })
  })

  it('den som är närmast 30 sekunder vinner spelet, utan tomtepengar', () => {
    let game = redo(tied(), 1000)
    game = stop(game, 'a', 20)
    game = stop(game, 'c', 33)
    expect(game.winner).toBe('c')
    expect(game.coins).toEqual({ a: 30, b: 10, c: 30 })
    expect(game.timing).toBeUndefined()
    expect(view(game, undefined, START + 40000).final!.tiebreak).toBeUndefined()
    expect(view(game, undefined, START + 40000).winner).toBe(3)
  })

  it('blir det lika spelas ett nytt utslag', () => {
    let game = redo(tied(), 1000)
    game = stop(game, 'a', 29)
    game = stop(game, 'c', 31)
    expect(game.winner).toBeUndefined()
    expect(game.timing).toMatchObject({ participants: ['a', 'c'], redo: [] })
    game = redo(game, START + 60000)
    expect(view(game, undefined, START + 60000).timing).toMatchObject({ utslag: true, stage: 'countdown' })
  })

  it('efter 60 sekunder stoppas de som är kvar, och är ingen i tid spelas det om', () => {
    let game = redo(tied(), 1000)
    expect(play(game, { type: 'timeout' }, at(START - 1))).toBeUndefined()
    game = run(game, { type: 'timeout' }, START)
    game = run(game, { type: 'timeout' }, START + 60000)
    expect(game.winner).toBeUndefined()
    expect(game.timing).toMatchObject({ participants: ['a', 'c'], finished: false, redo: [] })
  })

  it('en ensam i tid vinner', () => {
    let game = stop(redo(tied(), 1000), 'a', 5)
    game = run(game, { type: 'timeout' }, START + 60000)
    expect(game.winner).toBe('a')
  })

  it('lämnar den ena vinner den andra', () => {
    const game = run(tied(), { type: 'leave', player: 'a' }, 700)
    expect(game.winner).toBe('c')
    expect(game.timing).toBeUndefined()
  })

  it('går inte att hoppa över, och ingen annan kan gissa sig till vinsten under tiden', () => {
    const game = tied()
    expect(play(game, { type: 'host', action: 'skip', step: 'thinking' }, at(700))).toBeUndefined()
    expect(play(game, { type: 'guess', player: 'b', ...game.mystery!.solution }, at(700))).toBeUndefined()
  })
})
