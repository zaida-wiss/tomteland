import { describe, expect, it } from 'vitest'
import { newGame, play, view } from './engine.js'

// Testgräns: play() och view() för julcharader med lag (julcharader.md, ägaren 2026-12-27):
// lag bara över 10 spelare, två lag samtidigt, tre över 20.
const names = Array.from({ length: 30 }, (_, i) => 'p' + i)
const ctx = (online: string[]) => ({ now: 1000, online })

function started(count: number) {
  const players = names.slice(0, count)
  const context = ctx(players)
  let game = play(newGame(), { type: 'start', players })!
  for (const player of players) game = play(game, { type: 'done', player })!
  game = play(game, { type: 'next', player: players[0]! }, context)!
  // Förbi skärmarna mellan frågorna och minispelet, tills alla ska trycka Redo.
  while (!game.ready) game = play(game, { type: 'host', action: 'skip' }, context)!
  for (const player of players) game = play(game, { type: 'ready', phase: game.phase, player }, context)!
  return { game, players }
}
type State = ReturnType<typeof started>
const tv = (s: State) => view(s.game, undefined, 1000).minigame!
const mine = (s: State, player: string, now = 1000) => view(s.game, player, now).minigame!
const player = (s: State, seat: number) => s.players[seat - 1]!
const actors = (s: State) => tv(s).acts!.map(act => player(s, act.actor))
const teamOf = (s: State, who: string) => mine(s, who).team!
const clock = (s: State) => s.game.minigame!.deadline - 120000

function tap(s: State, guesser: string, right = true, after = 0): State {
  const now = clock(s) + after
  const actor = actors(s)[teamOf(s, guesser) - 1]!
  const answer = mine(s, actor, now).prompt
  const card = mine(s, guesser, now).cards!.find(c => (c.text === answer) === right)!.id
  return { ...s, game: play(s.game, { type: 'charadeguess', phase: s.game.phase, player: guesser, card }, { now, online: s.players })! }
}

describe('julcharader med lag', () => {
  it('upp till tio spelare är det inga lag', () => {
    const s = started(10)
    expect(tv(s).acts).toBeUndefined()
    expect(mine(s, s.players[0]!).team).toBeUndefined()
  })

  it.each([[11, 2], [20, 2], [21, 3], [30, 3]])('%i spelare blir %i lag som visar samtidigt', (count, teams) => {
    const s = started(count)
    expect(tv(s).acts).toHaveLength(teams)
    const sizes = Array.from({ length: teams }, (_, i) => s.players.filter(p => teamOf(s, p) === i + 1).length)
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1)
    const shown = actors(s).map((actor, i) => {
      expect(teamOf(s, actor)).toBe(i + 1)
      return mine(s, actor).prompt!
    })
    expect(new Set(shown).size).toBe(teams)
    expect(tv(s).answer).toBeUndefined()
    expect(tv(s).acts!.every(act => act.answer === undefined)).toBe(true)
  })

  it('man gissar på sitt eget lags nisse, med kort där det egna lagets svar finns', () => {
    const s = started(11)
    for (const who of s.players.filter(p => !actors(s).includes(p))) {
      const own = actors(s)[teamOf(s, who) - 1]!
      expect(player(s, mine(s, who).actor)).toBe(own)
      expect(mine(s, who, clock(s)).cards!.map(c => c.text)).toContain(mine(s, own).prompt)
    }
    // Den som visar i ett annat lag får inte gissa.
    expect(mine(s, actors(s)[0]!, clock(s)).cards).toBeUndefined()
  })

  it('rätt direkt ger 80 poäng, och charaden tar slut när alla lag har gissat klart', () => {
    let s = started(11)
    const guessers = s.players.filter(p => !actors(s).includes(p))
    const first = guessers.find(p => teamOf(s, p) === 1)!
    s = tap(s, first)
    expect(tv(s).points![s.players.indexOf(first)]).toBe(80)
    expect(tv(s).acts![0]!.correct).toEqual([s.players.indexOf(first) + 1])
    for (const who of guessers.filter(p => teamOf(s, p) === 1 && p !== first)) s = tap(s, who)
    expect(tv(s).finished).toBe(false)
    for (const who of guessers.filter(p => teamOf(s, p) === 2)) s = tap(s, who)
    expect(tv(s).finished).toBe(true)
    expect(tv(s).acts!.map(act => act.answer).every(Boolean)).toBe(true)
  })

  // #1218: poängen går på tiden, lika i alla lag.
  it('räknar tiden för var och en, oavsett lag', () => {
    let s = started(11)
    const guessers = s.players.filter(p => !actors(s).includes(p))
    const [one, two] = guessers.filter(p => teamOf(s, p) === 1)
    const other = guessers.find(p => teamOf(s, p) === 2)!
    s = tap(tap(tap(s, one!), other, true, 2000), two!, true, 20000)
    expect([one!, other, two!].map(p => tv(s).points![s.players.indexOf(p)])).toEqual([80, 79, 70])
    // Den som visar får hälften av det bästa i sitt eget lag (#1397).
    expect([teamOf(s, one!), teamOf(s, other)].map(team => tv(s).points![s.players.indexOf(actors(s)[team! - 1]!)])).toEqual([40, 40])
    expect(tv(s).acts!.map(act => act.won)).toEqual([[80, 70], [79]])
    const seat = s.players.indexOf(other) + 1
    expect(mine(s, two!).won![mine(s, two!).correct!.indexOf(seat)]).toBe(79)
  })

  // #1039: efter charaden står nissarna under det de valde, i varje lag för sig.
  it('TV:n får varje lags felval efteråt', () => {
    let s = started(11)
    const guessers = s.players.filter(p => !actors(s).includes(p))
    const wrong = guessers.find(p => teamOf(s, p) === 2)!
    s = tap(s, wrong, false)
    s = { ...s, game: play(s.game, { type: 'timeout' }, { now: s.game.minigame!.deadline, online: s.players })! }
    expect(tv(s).acts![0]!.wrong).toEqual([])
    expect(tv(s).acts![1]!.wrong!.map(choice => choice.seats)).toEqual([[s.players.indexOf(wrong) + 1]])
  })

  it('lämnar en som visar fortsätter det andra lagets charad', () => {
    let s = started(11)
    const [gone, other] = actors(s)
    s = { ...s, game: play(s.game, { type: 'leave', player: gone! }, ctx(s.players))! }
    expect(tv(s).finished).toBe(false)
    expect(tv(s).acts!.map(act => player(s, act.actor))).toEqual([other])
  })
})
