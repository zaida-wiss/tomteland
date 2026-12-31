import { explanation } from './story-blocks.js'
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

describe('vinnaren i finalen (#126)', () => {
  const sealAll = (coins: Game['coins'], ...right: string[]) => {
    const final = { ...reach('final'), coins }
    return run(final, ...players.map(player => seal(player, right.includes(player) ? final.mystery!.solution : wrong)))
  }

  it('den enda med rätt lösning vinner, oavsett saldo', () => {
    const judged = sealAll({ a: 0, b: 90, c: 90 }, 'a')
    expect(judged.winner).toBe('a')
    expect(view(judged).winner).toBe(1)
    expect(view(judged).final?.tiebreak).toBeUndefined()
  })

  it('av flera rätta vinner den med högst kvarvarande saldo', () => {
    const judged = sealAll({ a: 10, b: 30, c: 90 }, 'a', 'b')
    expect(judged.winner).toBe('b')
    expect(judged.tiebreak).toBeUndefined()
  })

  it('lika högsta saldo ger ingen vinnare utan signalerar utslag mellan just dem', () => {
    const judged = sealAll({ a: 30, c: 30, b: 10 }, 'a', 'b', 'c')
    expect(judged.winner).toBeUndefined()
    expect(judged.tiebreak).toEqual(['a', 'c'])
    for (const player of [undefined, ...players]) {
      expect(view(judged, player).winner).toBeUndefined()
      expect(view(judged, player).final?.tiebreak).toEqual([1, 3])
    }
  })

  it('utan rätt lösning finns varken vinnare eller utslag', () => {
    const judged = sealAll({ a: 90 })
    expect(judged.winner).toBeUndefined()
    expect(judged.tiebreak).toBeUndefined()
    expect(view(judged).final?.tiebreak).toBeUndefined()
  })

  it('vinnaren står fast även om saldot ändras eller någon lämnar efteråt', () => {
    const judged = sealAll({ a: 10, b: 30 }, 'a', 'b')
    expect(run(judged, { type: 'leave', player: 'c' }).winner).toBe('b')
  })

  it('röjs inte före den gemensamma bedömningen', () => {
    const final = reach('final')
    const sealed = run(final, seal('a', final.mystery!.solution))
    expect(sealed.winner).toBeUndefined()
    expect(view(sealed).winner).toBeUndefined()
    expect(run(sealed, { type: 'host', action: 'skip', step: 'thinking' }).winner).toBe('a')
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
      // Undantaget är TV:ns avslöjande när vinnaren är utsedd (#128); mobilerna får inte heller det.
      const { reveal, ...shown } = view(closed, player)
      if (player) expect(reveal).toBeUndefined()
      expect(view(closed, player).choices).toEqual(view(final, player).choices)
      // Larmet och ledtrådarna kan nämna samma ord som lösningen utan att röja den (#904).
      const seen = JSON.stringify({ ...shown, choices: undefined, alarm: undefined, clues: undefined })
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

describe('avslöjandet (#128)', () => {
  const sealAll = (coins: Game['coins'], ...right: string[]) => {
    const final = { ...reach('final'), coins }
    return run(final, ...players.map(player => seal(player, right.includes(player) ? final.mystery!.solution : wrong)))
  }
  const truth = (game: Game) => {
    const { culprit, item, place, motive } = game.mystery!.solution
    // Sorten väljer slutbilden (#1136) och följer bara med lösningen.
    // Förklaringen (#1275) följer med lösningen.
    return { culprit, item, place, motive, event: game.mystery!.event, story: explanation(game.mystery!.story!, culprit), clip: 'berattare-losning-' + game.mystery!.story }
  }

  it('TV:n får lösningen när en vinnare är utsedd, mobilerna aldrig', () => {
    const judged = sealAll({}, 'a')
    expect(view(judged).reveal).toEqual(truth(judged))
    for (const player of players) expect(view(judged, player).reveal).toBeUndefined()
  })

  it('lösningen stannar på servern före bedömningen, vid utslag och när ingen har rätt', () => {
    const final = reach('final')
    expect(view(final).reveal).toBeUndefined()
    expect(view(run(final, seal('a', final.mystery!.solution))).reveal).toBeUndefined()
    expect(view(sealAll({}, 'a', 'b')).reveal).toBeUndefined()
    expect(view(sealAll({})).reveal).toBeUndefined()
  })

  it('en rätt tidig gissning utser en vinnare och avslöjar också', () => {
    const open = { ...reach('round-7'), coins: { a: 20 } }
    const won = run(open, { type: 'guess', player: 'a', ...open.mystery!.solution })
    expect(view(won).reveal).toEqual(truth(won))
  })
})
