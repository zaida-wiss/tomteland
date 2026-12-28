import { describe, expect, it } from 'vitest'
import { devJump } from './devJump.js'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { LETTERS_TIME, closes } from './letters.js'

// Testgräns: play() och view() i spelet. En enda gång på sex minuter, och hjälp till barn som fastnar (#550).
// `a` har valt barn, `b` är vuxen.
const players = ['a', 'b']
const start = 1000
const at = (now: number) => ({ now, online: players, child: ['a'] })
const started = () => devJump(newGame(), players, 'letters', start, ['a'])!
const run = (game: Game, command: Command, now: number) => {
  const next = play(game, command, at(now))
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
const tick = (game: Game, now: number) => run(game, { type: 'timeout' }, now)
const me = (game: Game, player = 'a') => view(game, player, start).letters!.me!
const wordOf = (game: Game, player: string) => {
  const state = game.letters!.players[player]
  return state.child ? game.letters!.childWords[state.queue[0]] : game.letters!.words[state.queue[0]]
}
/** Bokstäverna som ligger rätt. */
const right = (game: Game, player = 'a') => {
  const { tiles, placed } = me(game, player)
  return placed.filter((tile, slot) => tile !== null && tiles[tile] === wordOf(game, player)[slot]).length
}

describe('Bokstavsgröten: en enda gång', () => {
  it('man gör så många ord man hinner på sex minuter, utan omgångar (ägaren 2026-12-28)', () => {
    expect(LETTERS_TIME).toBe(360000)
    let game = started()
    while (!game.letters!.finished) game = tick(game, closes(game.letters!))
    expect(game.summary).toBe('outcome')
    expect(view(game, undefined, start + LETTERS_TIME).letters).toMatchObject({ finished: true, remaining: 0 })
  })
})

describe('Bokstavsgröten: hjälp till barn som fastnar', () => {
  it('efter 20 sekunder på samma ord ligger en bokstav rätt och sitter fast, och den vuxna får ingen hjälp', () => {
    const game = started()
    expect(closes(game.letters!)).toBe(start + 20000)
    expect(play(game, { type: 'timeout' }, at(start + 19999))).toBeUndefined()
    const helped = tick(game, start + 20000)
    expect(right(helped)).toBe(1)
    expect(me(helped).locked).toEqual([0])
    expect(right(helped, 'b')).toBe(0)
    expect(me(helped, 'b').locked).toBeUndefined()
  })

  it('sedan en till var tionde sekund, så att ordet blir löst och nästa får ny tid', () => {
    let game = tick(started(), start + 20000)
    expect(closes(game.letters!)).toBe(start + 30000)
    game = tick(game, start + 30000)
    // Första barnordet har två bokstäver.
    expect(me(game).solved).toHaveLength(1)
    expect(me(game).locked).toBeUndefined()
    expect(closes(game.letters!)).toBe(start + 50000)
  })

  it('en bokstav som hjälpen har lagt går inte att flytta eller ersätta', () => {
    const game = tick(started(), start + 20000)
    const fixed = me(game).placed[0]!
    const other = 1 - fixed
    for (const move of [{ from: fixed, to: null }, { from: fixed, to: 1 }, { from: other, to: 0 }])
      expect(play(game, { type: 'lettersmove', player: 'a', ...move }, at(start + 21000))).toBeUndefined()
  })

  it('hjälpen flyttar bort en bokstav som ligger fel i rutan', () => {
    const fresh = started()
    const wrong = me(fresh).tiles.findIndex(letter => letter !== wordOf(fresh, 'a')[0])
    const game = tick(run(fresh, { type: 'lettersmove', player: 'a', from: wrong, to: 0 }, start), start + 20000)
    expect(me(game).placed[0]).not.toBe(wrong)
    expect(right(game)).toBe(1)
  })

  it('tiden börjar om för ett nytt ord', () => {
    const game = run(started(), { type: 'lettersskip', player: 'a' }, start + 15000)
    expect(closes(game.letters!)).toBe(start + 35000)
  })

  it('pausen räknas inte', () => {
    let game = run(started(), { type: 'drop' }, start + 5000)
    game = run(game, { type: 'host', action: 'resume' }, start + 105000)
    expect(closes(game.letters!)).toBe(start + 120000)
  })
})
