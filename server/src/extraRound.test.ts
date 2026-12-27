import { expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'

// Testgräns (#312): efter en final utan rätt svar, via play() och view() med styrd klocka.
const players = ['a', 'b', 'c']
const context = { now: 1000, online: players }
const run = (game: Game, ...commands: Command[]) => {
  for (const command of commands) {
    const next = play(game, command, context)
    expect(next, JSON.stringify(command)).toBeDefined()
    game = next!
  }
  return game
}
const wrong = { culprit: 'fel', item: 'fel', place: 'fel', motive: 'fel' }
const seal = (player: string, ...guesses: typeof wrong[]) => ({ type: 'seal', player, guesses }) as const
const host: Command = { type: 'host', action: 'skip', step: 'thinking' }
const done = players.map(player => ({ type: 'done', player }) as Command)
const next: Command = { type: 'next', player: 'a' }

// Finalen är bedömd och ingen hade rätt.
function unsolved(coins: Record<string, number> = { a: 150, b: 100, c: 90 }) {
  let game = run(newGame(), { type: 'start', players })
  game = { ...game, phase: 'round-10', coins }
  game = run(game, ...done, next)
  game = run(game, { type: 'host', action: 'skip', step: 'discussion' }, host)
  expect(game.solved).toEqual([])
  return game
}
// Ett extra minispel hoppas över, och alla trycker Klar och Nästa.
function extraPlayed(game: Game) {
  game = run(game, ...done, next)
  game = run(game, { type: 'host', action: 'skip', step: 'preparation' })
  return run(game, ...done, next)
}

it('fortsätter med ett slumpat minispel när ingen löste mysteriet, och sagan är inte slut', () => {
  const closed = unsolved()
  expect(view(closed, undefined, 1000).narration).not.toBe('berattare-slut')
  const game = run(closed, ...done, next)
  expect(game.phase).toBe('round-10')
  expect(game.order![8]).toBeDefined()
  expect(view(game).preparation?.missing).toEqual([1, 2, 3])
  expect(view(game).final).toBeUndefined()
  expect(view(game).extra).toBe(true)
})

it('går inte att gissa gratis eller köpa före nästa final', () => {
  const game = run(unsolved(), ...done, next)
  expect(view(game, 'a').guessOpen).toBe(false)
  expect(play(game, { type: 'guess', player: 'a', ...wrong }, context)).toBeUndefined()
  expect(play(game, seal('a', wrong), context)).toBeUndefined()
})

it('väntar inte på Nästa förrän alla är klara, och går inte vidare från en avgjord final', () => {
  expect(play(unsolved(), next, context)).toBeUndefined()
  const won = { ...unsolved(), solved: ['a'], winner: 'a' }
  expect(play({ ...won, done: players }, next, context)).toBeUndefined()
})

it('säljer en gissning för 100 tomtepengar, högst en per spelare, först efter minispelet', () => {
  let game = extraPlayed(unsolved())
  expect(game.phase).toBe('final')
  expect(view(game, 'a', 1000).final).toMatchObject({ price: 100, closed: false, clock: { stage: 'thinking' }, me: { attemptsLeft: 1 } })
  expect(view(game, 'c', 1000).final!.me).toMatchObject({ attemptsLeft: 0 })
  expect(play(game, seal('c', wrong), context)).toBeUndefined()
  expect(play(game, seal('a', wrong, wrong), context)).toBeUndefined()
  game = run(game, seal('a', wrong))
  expect(game.coins).toMatchObject({ a: 50, b: 100 })
  expect(play(game, seal('a', wrong), context)).toBeUndefined()
})

it('den som avstår betalar inget', () => {
  const game = run(extraPlayed(unsolved()), seal('a'))
  expect(game.coins!.a).toBe(150)
})

it('rättar samtidigt: bland de rätta vinner den med flest tomtepengar kvar, annars fortsätter spelet', () => {
  let game = extraPlayed(unsolved({ a: 150, b: 120, c: 90 }))
  const right = game.mystery!.solution
  game = run(game, seal('a', right))
  expect(game.winner).toBeUndefined()
  game = run(game, seal('b', right))
  expect(game.winner).toBe('a')

  let again = run(extraPlayed(unsolved()), seal('a', wrong), seal('b', wrong))
  expect(again.solved).toEqual([])
  again = extraPlayed(again)
  expect(again.phase).toBe('final')
  expect(view(again, 'a', 1000).final!.me).toMatchObject({ attemptsLeft: 0, sealed: false })
})

it('går direkt vidare när ingen har råd, och nästa extra minispel går att starta', () => {
  const game = extraPlayed(unsolved({ a: 0, b: 0, c: 0 }))
  expect(game.solved).toEqual([])
  expect(run(game, ...done, next).phase).toBe('round-10')
})

it('avgör lika saldo med utslag', () => {
  let game = extraPlayed(unsolved({ a: 150, b: 150, c: 0 }))
  const right = game.mystery!.solution
  game = run(game, seal('a', right), seal('b', right))
  expect(game.tiebreak).toEqual(['a', 'b'])
  expect(game.timing?.utslag).toBeTruthy()
})
