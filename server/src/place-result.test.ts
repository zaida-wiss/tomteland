import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'

// Testgräns: resultat och poäng på platsen (#760) och vem som använt fördelar (#495), via play() och view().
const online = ['a', 'b', 'c']
const run = (game: Game, command: Command, now = 1000) => {
  const next = play(game, command, { now, online })
  if (!next) throw new Error('avvisat: ' + command.type)
  return next
}

function intro() {
  let game = run(newGame(), { type: 'start', players: online })
  for (const player of online) game = run(game, { type: 'done', player })
  return run(game, { type: 'next', player: 'a' })
}

function preparing() {
  const game = run(run(run(intro(), { type: 'host', action: 'skip' }), { type: 'host', action: 'skip' }), { type: 'host', action: 'skip' })
  return { ...game, advantages: { a: [{ id: 'f1', kind: 'peek' as const, price: 7 }] } }
}

function finished(game: Game) {
  for (const player of online) game = run(game, { type: 'ready', phase: game.phase, player })
  // Hoppar till sista av de sex charaderna (#577), så att minispelet tar slut efter den.
  game = { ...game, teams: { ...game.teams!, index: 5 } }
  const card = view(game, 'b', 15000).minigame!.cards!.find(c => c.text === view(game, 'a', 15000).minigame!.prompt)!.id
  return run(game, { type: 'charadeguess', phase: game.phase, player: 'b', card }, 15000)
}

describe('platsens resultat', () => {
  it('visar tomtepengar från minispelet och totalt för TV och mobil', () => {
    const before = { ...preparing(), coins: { a: 40 } }
    expect(view(before).result).toBeUndefined()
    const result = finished(before)
    const rows = [{ seat: 1, earned: 50, total: 90 }, { seat: 2, earned: 50, total: 50 }, { seat: 3, earned: 0, total: 0 }]
    expect(view(result).result?.rows).toEqual(rows)
    expect(view(result, 'c').result).toEqual(view(result).result)
  })

  it('säger vem som använde vilken fördel, aldrig mot vem', () => {
    const used = run(preparing(), { type: 'use', player: 'a', advantage: 'f1', target: 3 })
    expect(view(used).result).toBeUndefined()
    expect(view(finished(used)).result?.advantages).toEqual([{ seat: 1, kind: 'peek' }])
  })

  it('säger vem som köpte nissesamtal, aldrig vem hen ringde', () => {
    const done = { ...finished(preparing()), coins: { b: 60 } }
    const after = run(done, { type: 'call', player: 'b', villager: 'hemlig-bybo' }, 15000)
    expect(view(after).result?.calls).toEqual([2])
    expect(JSON.stringify(view(after).result)).not.toContain('hemlig-bybo')
    expect(view(after, 'a').result).toEqual(view(after).result)
  })

  it('börjar tomt på nästa plats', () => {
    let game = finished(run(preparing(), { type: 'use', player: 'a', advantage: 'f1', target: 3 }))
    game = run(game, { type: 'host', action: 'skip' }, 15000)
    for (const player of online) game = run(game, { type: 'done', player }, 15000)
    expect(view(game).result?.rows).toHaveLength(3)
    game = run(game, { type: 'next', player: 'a' }, 15000)
    expect(view(game).result).toBeUndefined()
    expect(game.earned).toBeUndefined()
    expect(game.used).toBeUndefined()
  })

  it('visar poängen efter varje fråga i Would you rather, utan fördelsrader', () => {
    let game = run(intro(), { type: 'sync' })
    expect(view(game).result).toBeUndefined()
    for (const player of online) game = run(game, { type: 'wyr', player, pick: 0, guess: 0 })
    const result = view(game).result!
    expect(result.rows.map(row => row.earned)).toEqual(online.map(player => game.coins?.[player] ?? 0))
    expect(result.rows.some(row => row.earned > 0)).toBe(true)
    expect(result).not.toHaveProperty('advantages')
  })
})
