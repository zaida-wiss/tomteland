import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game, type RoundContext } from './engine.js'
import type { Minigame } from './playOrder.js'

// Inkopplingarna (#723–#727, #729, #730): varje färdigt minispel startar på sin lottade plats,
// går att ta sig förbi och spelet går vidare. Testgräns: play() och view().
const players = ['a', 'b', 'c', 'd']
const context = (wired = true): RoundContext => ({ now: 1000, online: players, wired })
const run = (game: Game, command: Command, at = context()) => {
  const next = play(game, command, at)
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
/** Spelet har nått ”redo” före minispelet på plats 2, där `id` ligger. */
function preparing(id: Minigame, who = players, wired = true) {
  const at = { now: 1000, online: who, wired }
  let game = run(newGame(), { type: 'start', players: who }, at)
  game = { ...game, order: [id, ...game.order!.filter(other => other !== id)] }
  game = run(game, { type: 'host', action: 'introdone' }, at)
  game = run(game, { type: 'host', action: 'skip' }, at)
  return run(game, { type: 'host', action: 'skip' }, at)
}
const ready = (game: Game, who = players) => who.reduce((g, player) => run(g, { type: 'ready', phase: g.phase, player }, { now: 1000, online: who }), game)
const skip = (game: Game) => run(game, { type: 'host', action: 'skip' })

const BUILT: [Minigame, (game: Game) => unknown, RegExp][] = [
  ['gissa-tiden', game => game.timing, /två minuter/],
  ['sorteringskampen', game => game.sorting, /Sortera/],
  ['ballongtavling', game => game.sorting?.kind === 'balloons' ? game.sorting : undefined, /ballong/i],
  ['reaktionsfoto', game => game.reaction, /bild/],
  ['saker-pa-det-muntligt', game => game.bet, /Säker på det/],
  ['bokstavsgroten', game => game.letters, /bokstäver/i],
  ['rita-gissa', game => game.drawing, /ritar/i]
]

describe.each(BUILT)('%s i spelordningen', (id, state, about) => {
  it('förklaras i förberedelsen utan att namnge kommande minispel', () => {
    const shown = view(preparing(id), undefined, 1000).preparation!
    expect(shown.about).toMatch(about)
    expect(JSON.stringify(view(preparing(id), 'a', 1000))).not.toContain(id)
  })

  it('startar på sin plats när alla är redo', () => {
    const game = ready(preparing(id))
    expect(state(game)).toBeDefined()
    expect(game.minigame).toBeUndefined()
    expect(view(game, undefined, 1000).preparation).toBeUndefined()
  })

  it('går att hoppa över, ger de tre minuterna efteråt och lämnas vid nästa plats', () => {
    let game = skip(ready(preparing(id)))
    expect(game.wait?.after).toBe(true)
    game = skip(game)
    for (const player of players) game = run(game, { type: 'done', player })
    game = run(game, { type: 'next', player: 'a' })
    expect(game.phase).toBe('round-3')
    expect(state(game)).toBeUndefined()
    expect(game.drawingMatch).toBeUndefined()
  })
})

it('julcharader spelas på sin egen plats och på platser vars minispel inte är byggt', () => {
  for (const id of ['julcharader', 'saker-pa-det-fysiskt'] as const) {
    expect(ready(preparing(id)).minigame).toMatchObject({ finished: false })
  }
})

it('Rita-gissa för två eller tre spelare är inte byggt, så julcharader spelas i stället', () => {
  const three = players.slice(0, 3)
  const game = ready(preparing('rita-gissa', three), three)
  expect(game.drawing).toBeUndefined()
  expect(game.minigame).toMatchObject({ finished: false })
  expect(view(preparing('rita-gissa', three), undefined, 1000).preparation?.about).toMatch(/julfras/)
})

it('utan inkoppling (testläget) spelas julcharader på alla platser', () => {
  const game = ready(preparing('gissa-tiden', players, false))
  expect(game.timing).toBeUndefined()
  expect(game.minigame).toMatchObject({ finished: false })
})

it('paus och Klar går inte medan Rita-gissa pågår', () => {
  const game = ready(preparing('rita-gissa'))
  expect(play(game, { type: 'done', player: 'a' }, context())).toBeUndefined()
  expect(play(game, { type: 'next', player: 'a' }, context())).toBeUndefined()
})
