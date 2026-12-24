import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'

const players = ['a', 'b', 'c']

function run(game: Game, ...commands: Command[]) {
  for (const command of commands) {
    const next = play(game, command)
    expect(next, JSON.stringify(command)).toBeDefined()
    game = next!
  }
  return game
}

function reach(phase: Game['phase'], before: (game: Game) => Game = game => game): Game {
  let game = run(newGame(), { type: 'start', players })
  while (game.phase !== phase) {
    if (game.phase === 'round-7') game = before(game)
    game = run(game, ...players.map(player => ({ type: 'done', player }) as Command), { type: 'next', player: 'a' })
  }
  // Fem minuters öppen diskussion först (#367). Förseglingen öppnas i betänketiden.
  if (phase === 'final' && !game.solved) game = play(game, { type: 'timeout' }, { now: 5 * 60000, online: players })!
  return game
}

const wrong = { culprit: 'fel', item: 'fel', place: 'fel', motive: 'fel' }
const seal = (player: string, ...guesses: typeof wrong[]) => ({ type: 'seal', player, guesses }) as const
const early = (game: Game) => run({ ...game, coins: { a: 20 } }, { type: 'guess', player: 'a', ...wrong })

describe('förseglad slutgissning', () => {
  it('är gratis och tar upp till de försök som återstår', () => {
    const final = { ...reach('final'), coins: { a: 0, b: 0, c: 0 } }
    const sealed = run(final, seal('a', wrong, wrong))
    expect(sealed.coins).toEqual(final.coins)
    expect(sealed.sealed).toEqual({ a: [wrong, wrong] })
    expect(play(final, seal('a', wrong, wrong, wrong))).toBeUndefined()
  })

  it('en tidig gissning har redan förbrukat ett försök', () => {
    const final = reach('final', early)
    expect(play(final, seal('a', wrong, wrong))).toBeUndefined()
    expect(run(final, seal('a', wrong)).sealed?.a).toEqual([wrong])
  })

  it('den som saknar försök kan inte gissa och väntas inte in', () => {
    const final = { ...reach('final'), guesses: [{ player: 'a', correct: 0 }, { player: 'a', correct: 0 }] }
    expect(play(final, seal('a'))).toBeUndefined()
    expect(run(final, seal('b'), seal('c')).solved).toEqual([])
  })

  it('går bara i finalen, en gång per spelare, och aldrig under paus', () => {
    expect(play(reach('round-10'), seal('a', wrong))).toBeUndefined()
    const sealed = run(reach('final'), seal('a', wrong))
    expect(play(sealed, seal('a', wrong))).toBeUndefined()
    expect(play(run(sealed, { type: 'pause', player: 'a' }), seal('b'))).toBeUndefined()
  })

  it('bedömer alla samtidigt när den sista har förseglat', () => {
    const final = reach('final')
    const right = final.mystery!.solution
    const two = run(final, seal('a', wrong, right), seal('b', wrong))
    expect(two.solved).toBeUndefined()
    expect(run(two, seal('c')).solved).toEqual(['a'])
  })

  it('väntar på den frånkopplade, men TV:n kan avsluta inlämningen', () => {
    const final = reach('final')
    const context = { now: 0, online: ['a'] }
    const sealed = play(final, seal('a', final.mystery!.solution), context)!
    expect(sealed.solved).toBeUndefined()
    expect(run(sealed, { type: 'host', action: 'skip', step: 'thinking' }).solved).toEqual(['a'])
  })

  it('en spelare som lämnar väntas inte in och kan inte vinna', () => {
    const final = reach('final')
    const sealed = run(final, seal('a', final.mystery!.solution), seal('b'), seal('c'))
    expect(sealed.solved).toEqual(['a'])
    const left = run(run(final, seal('a', final.mystery!.solution), seal('b')), { type: 'leave', player: 'c' })
    expect(left.solved).toEqual(['a'])
    expect(run(final, seal('a', final.mystery!.solution), { type: 'leave', player: 'a' }, seal('b'), seal('c')).solved).toEqual([])
  })

  it('avslöjas direkt utan vinnare om ingen har försök kvar', () => {
    const spent = (game: Game) => ({ ...game, guesses: players.flatMap(player => [{ player, correct: 0 }, { player, correct: 0 }]) })
    expect(reach('final', spent).solved).toEqual([])
  })

  it('en bedömd final tar inte emot fler gissningar', () => {
    const closed = run(reach('final'), { type: 'host', action: 'skip', step: 'thinking' })
    expect(play(closed, seal('a', wrong))).toBeUndefined()
    expect(play(closed, { type: 'host', action: 'skip', step: 'thinking' })).toBeUndefined()
  })
})

describe('finalvyn', () => {
  it('visar vem som har förseglat, aldrig något svar eller vem som hade rätt', () => {
    const final = reach('final')
    const { solution } = final.mystery!
    const sealed = run(final, seal('b', solution))
    const { clock, ...rest } = view(sealed).final!
    expect(clock?.stage).toBe('thinking')
    expect(rest).toEqual({ closed: false, sealed: [2], waiting: [1, 3] })
    expect(view(sealed, 'a').final?.me).toMatchObject({ attemptsLeft: 2, sealed: false })
    expect(view(sealed, 'b').final?.me).toMatchObject({ sealed: true })
    expect(view(sealed, 'b').final?.me?.options).toBeUndefined()
    const closed = run(sealed, seal('a'), seal('c'))
    for (const player of [undefined, ...players]) {
      // `choices` listar hela utbudet med flit (beslut 2026-12-23, #576) och är lika före och efter bedömningen.
      expect(view(closed, player).choices).toEqual(view(final, player).choices)
      const seen = JSON.stringify({ ...view(closed, player), choices: undefined })
      for (const secret of [solution.item, solution.place, solution.motive]) expect(seen).not.toContain(secret)
    }
    const settled = { ...view(closed).final!, clock: undefined }
    expect(settled).toEqual({ closed: true, sealed: [2, 1, 3].sort(), waiting: [] })
  })

  it('finns inte efter en rätt tidig gissning', () => {
    const won = { ...reach('final'), winner: 'a' }
    expect(view(won, 'a').final).toBeUndefined()
  })
})
