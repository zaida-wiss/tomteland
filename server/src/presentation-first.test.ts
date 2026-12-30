import { describe, expect, it } from 'vitest'
import { AUCTION_ITEMS } from './auction.js'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { MENU, type MiniId } from './mini.js'
import { narration } from './narration.js'
import { MINIGAMES } from './playOrder.js'

// Ägaren 2026-12-28 (#1132): varje minispel presenteras först, utan nedräkning, och börjar när alla är redo.
// Från presentationen till resultatet finns inga ledtrådar, samtal, tips eller presentationer. En sak i taget.
// Testgräns: spelmotorns play() och view().
const players = ['a', 'b', 'c', 'd']
const context = { now: 1000, online: players, wired: true, auction: AUCTION_ITEMS }
const run = (game: Game, command: Command) => {
  const next = play(game, command, context)
  if (!next) throw new Error('nekat: ' + JSON.stringify(command))
  return next
}
const host = (game: Game) => run(game, { type: 'host', action: 'skip' })
const ready = (game: Game) => players.reduce((g, player) => run(g, { type: 'ready', phase: g.phase, player }), game)

const STARTED = ['wyr', 'minigame', 'timing', 'sorting', 'reaction', 'bet', 'letters', 'skating', 'race', 'parcel', 'drawing'] as const
const started = (game: Game) => STARTED.filter(key => view(game, undefined, 1000)[key])

// Ett obesvarat tips och ett köpt samtal väntar: inget av dem får höras.
const waiting = (game: Game): Game => ({ ...game,
  tips: players.map((player, text) => ({ player, phase: 'round-2' as const, rings: 1, text })),
  calls: { a: { villager: 'N05', phase: 'round-2' } } })

function quiet(game: Game) {
  for (const player of [undefined, ...players]) {
    const seen = view(game, player, 1000)
    expect(seen.tip).toBeUndefined()
    expect(seen.call?.active).toBeUndefined()
    expect(seen.accuse).toBeUndefined()
    expect(seen.story).toBeUndefined()
    expect(seen).not.toHaveProperty('cast')
  }
  expect(narration(game) ?? '').not.toMatch(/intro|larm|auktion|tips/)
}

function presented(game: Game) {
  const seen = view(game, undefined, 1000)
  expect(seen.preparation?.about).toBeTruthy()
  expect(seen.preparation?.missing).toEqual([1, 2, 3, 4])
  expect(JSON.stringify(seen.preparation)).not.toMatch(/countdown|remaining|deadline/)
  expect(started(game)).toEqual([])
  quiet(game)
}

describe.each(MENU.map(item => item.id))('bara minispel: %s', (id: MiniId) => {
  const picked = () => run(run(newGame(), { type: 'start', players, mode: 'mini' }), { type: 'host', action: 'pick', minigame: id })

  it('presenteras först och börjar när alla är redo', () => {
    presented(waiting(picked()))
    const playing = ready(waiting(picked()))
    expect(view(playing, undefined, 1000).preparation?.round).toBe(view(playing, undefined, 1000).preparation ? 1 : undefined)
    expect(started(playing)).toHaveLength(1)
    quiet(playing)
  })
})

const intro = () => run(run(newGame(), { type: 'start', players }), { type: 'host', action: 'introdone' })

describe('hela spelet', () => {
  it('Would you rather presenteras efter introt och börjar när alla är redo', () => {
    const game = waiting(intro())
    presented(game)
    expect(view(game, undefined, 1000).preparation?.about).toMatch(/Would you rather/)
    const playing = ready(game)
    expect(started(playing)).toEqual(['wyr'])
    quiet(playing)
  })

  it('TV:n kan sluta vänta på Redo före Would you rather', () => {
    expect(started(run(intro(), { type: 'host', action: 'skip', step: 'preparation' }))).toEqual(['wyr'])
  })

  it('ett andra hopp över introt startar ingenting om', () => {
    expect(play(intro(), { type: 'host', action: 'introdone' }, context)).toBeUndefined()
  })

  it.each(MINIGAMES.filter(id => id !== 'saker-pa-det-fysiskt'))('%s på sin plats presenteras först', id => {
    // Förbi Would you rather, resultatlistan, vad som har hänt och den första auktionen.
    let game = host(host(host(host(ready(intro())))))
    game = { ...game, order: [id, ...MINIGAMES.filter(other => other !== id)] }
    expect(game.phase).toBe('round-2')
    presented(waiting(game))
    const playing = ready(waiting(game))
    expect(started(playing)).toHaveLength(1)
    quiet(playing)
  })

  // En sak i taget, i fast ordning: presentation, minispel, utfall, resultatlista, detektivstuga, auktion, presentation.
  it('ett varv visar en sak i taget i turordning', () => {
    const step = (game: Game) => {
      const seen = view(game, undefined, 1000)
      const shown = [
        seen.preparation && 'presentation',
        !seen.preparation && !seen.wait && !seen.summary && !seen.auction && started(game).length && 'minispel',
        seen.summary && (seen.summary === 'outcome' ? 'utfall' : 'resultat'),
        seen.wait && 'detektivstuga',
        seen.auction && 'auktion'
      ].filter(Boolean)
      expect(shown).toHaveLength(1)
      return shown[0]
    }
    let game = host(host(host(host(ready(intro())))))
    const order = [step(game)]
    game = ready(game)
    // Före loppet ställer alla in mobilen och trycker Redo en gång till (#1159).
    if (game.between) game = ready(game)
    order.push(step(game))
    for (let i = 0; i < 4; i++) {
      game = host(game)
      order.push(step(game))
    }
    expect(order).toEqual(['presentation', 'minispel', 'utfall', 'resultat', 'detektivstuga', 'auktion'])
  })
})
