import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'

// #367: finalen på torget. Fem minuters öppen diskussion, sedan högst fem minuters betänketid med hemlig slutgissning.
const players = ['a', 'b', 'c']
const online = players
const MINUTE = 60000

function run(game: Game, ...commands: Command[]) {
  for (const command of commands) {
    const next = play(game, command)
    expect(next, JSON.stringify(command)).toBeDefined()
    game = next!
  }
  return game
}

function reach(phase: Game['phase']): Game {
  let game = run(newGame(), { type: 'start', players })
  while (game.phase !== phase) {
    game = run(game, ...players.map(player => ({ type: 'done', player }) as Command), { type: 'next', player: 'a' })
  }
  return game
}

const wrong = { culprit: 'fel', item: 'fel', place: 'fel', motive: 'fel' }
const seal = (player: string, ...guesses: typeof wrong[]) => ({ type: 'seal', player, guesses }) as const

describe('finalens klocka', () => {
  it('börjar med öppen diskussion: förseglingen är stängd och TV:n visar nedräkning', () => {
    const final = reach('final')
    expect(view(final, 'a', 0).final?.clock).toEqual({ stage: 'discussion', remaining: 5 * MINUTE })
    expect(play(final, seal('a', wrong), { now: 0, online })).toBeUndefined()
  })

  it('efter fem minuters diskussion öppnas betänketiden, med nedräkning och förseglingen', () => {
    const final = reach('final')
    const thinking = play(final, { type: 'timeout' }, { now: 5 * MINUTE, online })!
    expect(view(thinking, 'a', 5 * MINUTE).final?.clock).toEqual({ stage: 'thinking', remaining: 5 * MINUTE })
    expect(play(thinking, seal('a', wrong), { now: 5 * MINUTE, online })).toBeDefined()
  })

  it('när betänketiden är slut bedöms det som har förseglats', () => {
    const final = reach('final')
    const thinking = play(final, { type: 'timeout' }, { now: 5 * MINUTE, online })!
    const sealed = play(thinking, seal('a', final.mystery!.solution as typeof wrong), { now: 6 * MINUTE, online })!
    const judged = play(sealed, { type: 'timeout' }, { now: 10 * MINUTE, online })!
    expect(judged.solved).toEqual(['a'])
    expect(view(judged, 'a', 10 * MINUTE).final?.closed).toBe(true)
  })

  it('paus fryser nedräkningen och den fortsätter där den var', () => {
    const final = reach('final')
    const paused = play(final, { type: 'host', action: 'pause' }, { now: MINUTE, online })!
    expect(view(paused, 'a', MINUTE).final?.clock?.remaining).toBe(4 * MINUTE)
    const resumed = play(paused, { type: 'host', action: 'resume' }, { now: 9 * MINUTE, online })!
    expect(view(resumed, 'a', 9 * MINUTE).final?.clock?.remaining).toBe(4 * MINUTE)
  })

  it('att TV:n hoppar över diskussionen går till betänketiden, och att hoppa över betänketiden bedömer', () => {
    const final = reach('final')
    const thinking = play(final, { type: 'host', action: 'skip', step: 'discussion' }, { now: MINUTE, online })!
    expect(thinking.finalClock?.stage).toBe('thinking')
    expect(thinking.solved).toBeUndefined()
    const judged = play(thinking, { type: 'host', action: 'skip', step: 'thinking' }, { now: 2 * MINUTE, online })!
    expect(judged.solved).toEqual([])
  })

  // #620: skippet gäller bara det steg TV:n visade när man tryckte.
  it('ett skip för diskussionen gör ingenting när betänketiden redan har börjat', () => {
    const thinking = play(reach('final'), { type: 'timeout' }, { now: 5 * MINUTE, online })!
    expect(play(thinking, { type: 'host', action: 'skip', step: 'discussion' }, { now: 5 * MINUTE, online })).toBeUndefined()
  })

  it('ett skip för betänketiden gör ingenting under diskussionen', () => {
    expect(play(reach('final'), { type: 'host', action: 'skip', step: 'thinking' }, { now: MINUTE, online })).toBeUndefined()
  })

  it('ett skip utan steg gör ingenting i finalen', () => {
    const final = reach('final')
    const thinking = play(final, { type: 'timeout' }, { now: 5 * MINUTE, online })!
    for (const game of [final, thinking]) {
      expect(play(game, { type: 'host', action: 'skip' }, { now: 5 * MINUTE, online })).toBeUndefined()
    }
  })

  it('ett skip för ett av finalens steg gör ingenting utanför finalen', () => {
    const intro = run(newGame(), { type: 'start', players })
    const wyr = play(intro, { type: 'host', action: 'introdone' }, { now: 0, online })!
    expect(play(wyr, { type: 'host', action: 'skip' }, { now: 0, online })).toBeDefined()
    expect(play(wyr, { type: 'host', action: 'skip', step: 'thinking' }, { now: 0, online })).toBeUndefined()
  })
})
