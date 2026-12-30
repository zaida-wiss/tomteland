import { describe, expect, it } from 'vitest'
import { devJump } from './devJump.js'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { LETTERS_TIME } from './letters.js'
import { narration } from './narration.js'

// Testgräns (#547): play() och view() för Bokstavsgröten i spelet. Orden läses ur serverns läge bara för att bygga rätt flyttar.
const players = ['a', 'b', 'c']
const now = 1000
const context = { now, online: players }
const started = () => devJump(newGame(), players, 'letters', now)!
const run = (game: Game, command: Command, at = context) => {
  const next = play(game, command, at)
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
function solve(game: Game, player: string, at = context) {
  const solved = game.letters!.players[player].solved.length
  const word = game.letters!.words[game.letters!.players[player].queue[0]]
  for (let i = 0; i < word.length && game.letters!.players[player].solved.length === solved; i++) {
    const { tiles, placed } = view(game, player, at.now).letters!.me!
    const from = tiles.findIndex((letter, tile) => letter === word[i] && !placed.slice(0, i).includes(tile))
    if (placed[i] !== from) game = run(game, { type: 'lettersmove', player, from, to: i }, at)
  }
  return game
}
const timeout = (game: Game, at = now + LETTERS_TIME) => run(game, { type: 'timeout' }, { now: at, online: players })
const coins = (game: Game) => players.map(player => game.coins?.[player] ?? 0)

describe('Bokstavsgröten i spelet', () => {
  it('startar i en runda, och TV:n ser klockan och antal men varken ord eller bokstäver', () => {
    const game = started()
    const tv = view(game, undefined, now)
    expect(tv.letters).toEqual({ remaining: LETTERS_TIME, finished: false, scores: [1, 2, 3].map(seat => ({ seat, solved: 0 })) })
    expect(tv.minigame).toBeUndefined()
    expect(JSON.stringify(tv)).not.toContain(game.letters!.words[0])
    expect(view(game, 'a', now).letters!.me).toMatchObject({ solved: [] })
    expect(view(game, 'a', now).letters!.me!.tiles).toHaveLength(game.letters!.words[0].length)
  })

  it('ett löst ord syns bara för spelaren själv, och TV:n räknar upp', () => {
    const before = started()
    const word = before.letters!.words[0]
    const game = solve(before, 'a')
    expect(view(game, 'a', now).letters!.me!.solved).toEqual([word])
    expect(view(game, 'b', now).letters!.me!.solved).toEqual([])
    expect(view(game, undefined, now).letters!.scores[0]).toEqual({ seat: 1, solved: 1 })
  })

  it('flest lösta vinner, den utan lösta ord får inget, 4 poäng per löst ord en enda gång (#1241)', () => {
    let game = solve(solve(started(), 'b'), 'b')
    game = timeout(solve(game, 'a'))
    expect(coins(game)).toEqual([4, 8, 0])
    expect(view(game, undefined, now).letters).toMatchObject({ finished: true, scores: [
      { seat: 2, solved: 2, place: 1, amount: 8 }, { seat: 1, solved: 1, place: 2, amount: 4 }, { seat: 3, solved: 0, place: 3, amount: 0 }] })
    expect(play(game, { type: 'timeout' }, { now: now + 2 * LETTERS_TIME, online: players })?.coins).not.toEqual({ a: 8, b: 16 })
    expect(coins(run(game, { type: 'done', player: 'a' }))).toEqual([4, 8, 0])
  })

  it('löser ingen något delas inget ut', () => {
    expect(coins(timeout(started()))).toEqual([0, 0, 0])
  })

  it('väntar in tiden, och sedan följer tre minuter efter minispelet och nästa runda går att starta', () => {
    const game = started()
    expect(play(game, { type: 'timeout' }, context)).toBeUndefined()
    expect(play(game, { type: 'done', player: 'a' }, context)).toBeUndefined()
    let done = timeout(game)
    expect(done.summary).toBe('outcome')
    // Förbi utfallet och resultatlistan (#760).
    done = run(run(done, { type: 'host', action: 'skip' }), { type: 'host', action: 'skip' })
    expect(done.wait).toMatchObject({ after: true })
    expect(play(done, { type: 'lettersmove', player: 'a', from: 0, to: 1 }, context)).toBeUndefined()
  })

  it('går inte att pausa för hand, men ett nätavbrott fryser tiden', () => {
    const game = started()
    expect(play(game, { type: 'pause', player: 'a' }, context)).toBeUndefined()
    expect(play(game, { type: 'host', action: 'pause' }, context)).toBeUndefined()
    let paused = run(game, { type: 'drop' }, { now: now + 1000, online: players })
    expect(paused.paused).toBe(true)
    expect(play(paused, { type: 'lettersskip', player: 'a' }, context)).toBeUndefined()
    expect(play(paused, { type: 'timeout' }, { now: now + 2 * LETTERS_TIME, online: players })).toBeUndefined()
    paused = run(paused, { type: 'host', action: 'resume' }, { now: now + 500000, online: players })
    expect(view(paused, undefined, now + 500000).letters!.remaining).toBe(LETTERS_TIME - 1000)
  })

  // #793: pausen räknas inte in i minuten utan rätt bokstav.
  it('paustiden räknas inte mot den gula ramen', () => {
    let game = run(started(), { type: 'drop' }, { now: now + 1000, online: players })
    game = run(game, { type: 'host', action: 'resume' }, { now: now + 500000, online: players })
    const { tiles } = view(game, 'a', now + 500000).letters!.me!
    const from = tiles.indexOf(game.letters!.words[0][0])
    const move = { type: 'lettersmove' as const, player: 'a', from, to: 0 }
    expect(view(run(game, move, { now: now + 500000 + 58999, online: players }), 'a', now).letters!.me!.hint).toBeUndefined()
    expect(view(run(game, move, { now: now + 500000 + 59000, online: players }), 'a', now).letters!.me!.hint).toBe(0)
  })

  it('slutar när alla anslutna är klara, och den som har lämnat räknas inte', () => {
    let game = run(started(), { type: 'leave', player: 'c' })
    expect(view(game, undefined, now).letters!.scores.map(score => score.seat)).toEqual([1, 2])
    game = { ...game, letters: { ...game.letters!, players: { ...game.letters!.players, a: { ...game.letters!.players.a, queue: game.letters!.players.a.queue.slice(0, 1) } } } }
    game = solve(game, 'a')
    expect(game.letters!.finished).toBe(false)
    game = run(game, { type: 'sync' }, { now, online: ['a'] })
    expect(game.letters!.finished).toBe(true)
  })

  it('TV:ns Hoppa över avslutar spelet, och berättaren säger vad man ska göra så länge det pågår', () => {
    const game = started()
    expect(narration(game)).toBe('berattare-bokstavsgroten')
    const skipped = run(game, { type: 'host', action: 'skip' })
    expect(skipped.letters!.finished).toBe(true)
    expect(narration(skipped)).toBeUndefined()
  })

  it('ett drag som gjordes mot ett annat ord flyttar ingenting', () => {
    const game = started()
    const seen = view(game, 'a', now).letters!.me!.tiles.join('')
    const next = run(game, { type: 'lettersskip', player: 'a' })
    // Två ord kan ge samma bokstavsrad. Då är draget inte gammalt.
    if (view(next, 'a', now).letters!.me!.tiles.join('') === seen) return
    expect(play(next, { type: 'lettersmove', player: 'a', from: 0, to: 0, seen }, context)).toBeUndefined()
  })

  it('sparar bara bokstäver för ord som spelaren har kommit till', () => {
    expect(Object.keys(started().letters!.players.a.tiles)).toHaveLength(1)
    expect(Object.keys(solve(started(), 'a').letters!.players.a.tiles)).toHaveLength(2)
  })

  it('i spelet får ett barn barnord (två bokstäver först) och en vuxen vuxenord, och mobilen ser ordgränserna för det aktuella ordet', () => {
    const game = devJump(newGame(), players, 'letters', now, ['a'])!
    expect(view(game, 'a', now).letters!.me!.tiles).toHaveLength(2)
    const adult = view(game, 'b', now).letters!.me!
    expect(adult.tiles.length).toBeGreaterThan(7)
    expect(adult.groups).toEqual([adult.tiles.length])
  })
})
