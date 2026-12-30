import { describe, expect, it } from 'vitest'
import { SOLD_ITEMS } from './auction.js'
import { newGame, play, type Command, type Game } from './engine.js'

// Ägaren 2026-12-30: man kommer alltid till auktionssalen, en gång på varje plats, och aldrig mitt i ett minispel (#1223).
// Spelar hela spelet från start till final. Efter sista platsen hålls ingen auktion (SPELORDNING_SPEC).
const players = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l']

const running = (game: Game) => !!(
  game.between || game.summary === 'round' ||
  game.timing && !game.timing.finished || game.sorting && !game.sorting.finished ||
  game.reaction && !game.reaction.finished || game.bet && !game.bet.finished ||
  game.letters && !game.letters.finished || game.parcel && game.parcel.stage !== 'done' ||
  game.skating && !game.skating.finished || game.race && !game.race.finished ||
  game.drawingMatch && !game.drawingMatch.result || game.series && !game.series.done)

const contextAt = (now: number) => ({ now, online: players, wired: true, auction: SOLD_ITEMS, draw: () => 0 })
const selling = (game: Game) => !!game.auction && !game.auction.resolved

type Setup = { coins: number, owns: boolean }

// Alla gör det de kan. I auktionssalen bjuder de första så länge de har råd och resten avstår.
function step(game: Game, now: number): { game: Game, now: number } {
  const context = contextAt(now)
  const attempts = (player: string, index: number): Command[] => selling(game)
    ? [...index < game.auction!.items.length ? [{ type: 'bid' as const, player, kind: game.auction!.items[index]!, amount: 1 }] : [], { type: 'pass', player }]
    : [{ type: 'ready', phase: game.phase, player }, { type: 'done', player }, { type: 'next', player },
      { type: 'drawready', player }, { type: 'wager', player, pick: 'abstain', amount: 0 }, { type: 'begin', player },
      { type: 'stop', player }, { type: 'vote', phase: game.phase, player, cleared: true }]
  for (const [index, player] of players.entries()) {
    for (const command of attempts(player, index)) {
      const next = play(game, command, context)
      if (next) return { game: next, now: now + 100 }
    }
  }
  const later = now + 15000
  const waited = !running(game) && !game.auction?.war && play(game, { type: 'host', action: 'skip' }, contextAt(later))
  return { game: waited || play(game, { type: 'timeout' }, contextAt(later)) || game, now: later }
}

/** Spelar hela spelet. `held`: platsen (1–10) för varje auktion, Would you rather är plats 1. `trail`: momenten i den ordning de kom. */
function playGame(order: (drawn: string[]) => string[], { coins, owns }: Setup) {
  let game = play(newGame(), { type: 'start', players }, contextAt(0))!
  game = { ...game, order: order(game.order!) as Game['order'], wired: true }
  const held: number[] = []
  const trail: string[] = []
  const note = () => {
    const place = game.phase.startsWith('round-') ? Number(game.phase.slice(6)) : 1
    const step = selling(game) ? 'auktion' : game.wait?.after ? 'stugan' : running(game) ? 'minispel' : undefined
    const entry = step && `${step} ${game.auction?.opening && selling(game) ? 1 : place}`
    if (entry && trail.at(-1) !== entry) trail.push(entry)
  }
  let now = 1000
  for (let i = 0; i < 20000 && game.phase !== 'final'; i++) {
    const before = selling(game)
    game = { ...game, coins: Object.fromEntries(players.map(p => [p, coins])),
      ...owns && { advantages: Object.fromEntries(players.map(p => [p, SOLD_ITEMS.map(kind => ({ id: 'x-' + kind, kind, price: 1 }))])) } }
    const stepped = game.phase === 'intro' && !game.ready && !game.wyr && !game.summary && !game.news && !game.auction
      ? { game: play(game, { type: 'host', action: 'introdone' }, contextAt(now))!, now }
      : step(game, now)
    ;({ game, now } = stepped)
    note()
    if (selling(game)) {
      expect(running(game), 'auktion mitt i ett minispel').toBe(false)
      if (!before) held.push(game.auction!.opening ? 1 : Number(game.phase.slice(6)))
    }
  }
  expect(game.phase, 'spelet nådde finalen').toBe('final')
  return { held, trail }
}

const auctions = (...args: Parameters<typeof playGame>) => playGame(...args).held

const rotate = (by: number) => (drawn: string[]) => [...drawn.slice(by), ...drawn.slice(0, by)]
const once = [1, 2, 3, 4, 5, 6, 7, 8, 9]

describe('auktionssalen en gång på varje plats', () => {
  // Varje lottat minispel hamnar på varje plats, julcharaderna med.
  it.each([0, 1, 2, 3, 4, 5, 6, 7, 8])('ordningen vriden %i steg', by => {
    expect(auctions(rotate(by), { coins: 100, owns: false })).toEqual(once)
  })

  it('även när ingen har råd', () => {
    expect(auctions(rotate(0), { coins: 0, owns: false })).toEqual(once)
  })

  it('även när alla redan har fördelar', () => {
    expect(auctions(rotate(0), { coins: 100, owns: true })).toEqual(once)
  })

  // Ägaren 2026-12-30: ”man går till detektivstugan emellan. Sen går man till auktionssalen och sen går man till den nya platsen.”
  it('mellan två platser: minispelet, detektivstugan, auktionssalen, nya platsen', () => {
    const { trail } = playGame(rotate(0), { coins: 100, owns: false })
    // Före plats 2 finns ingen stuga: auktionen följer direkt efter Would you rather (#897).
    expect(trail[0]).toBe('auktion 1')
    const places = [2, 3, 4, 5, 6, 7, 8, 9].flatMap(place => [`minispel ${place}`, `stugan ${place}`, `auktion ${place}`])
    expect(trail.slice(1, 1 + places.length)).toEqual(places)
    expect(trail[1 + places.length]).toBe('minispel 10')
  })
})
