import { describe, expect, it } from 'vitest'
import { AUCTION_ITEMS } from './auction.js'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { MENU, type MiniId } from './mini.js'
import { narration } from './narration.js'

// #816: läge B, bara minispel. Meny, förberedelse, spel, utfall, resultatlista och meny igen.
// Testgräns: spelmotorns play() och view() med styrd klocka.
const players = ['a', 'b', 'c', 'd']
const context = (online = players) => ({ now: 1000, online, auction: AUCTION_ITEMS })
const run = (game: Game, command: Command, online?: string[]) => {
  const next = play(game, command, context(online))
  if (!next) throw new Error('nekat: ' + JSON.stringify(command))
  return next
}
const host = (game: Game, action: 'skip' | 'menu' | 'restart') => run(game, { type: 'host', action })
const start = (who = players) => run(newGame(), { type: 'start', players: who, mode: 'mini' }, who)
const pick = (game: Game, minigame: MiniId) => run(game, { type: 'host', action: 'pick', minigame })
const ready = (game: Game, who = players) => who.reduce((g, player) => run(g, { type: 'ready', phase: g.phase, player }, who), game)
const klar = (game: Game, who = players) => who.reduce((g, player) => run(g, { type: 'done', player }, who), game)

// Vad TV:n visar av det valda spelet när det pågår.
const RUNNING: Record<Exclude<MiniId, 'would-you-rather'>, 'minigame' | 'timing' | 'sorting' | 'reaction' | 'bet' | 'letters' | 'skating' | 'race' | 'drawing' | 'parcel'> = {
  julcharader: 'minigame', 'gissa-tiden': 'timing', sorteringskampen: 'sorting', ballongtavling: 'sorting',
  reaktionsfoto: 'reaction', 'saker-pa-det-muntligt': 'bet', bokstavsgroten: 'letters', 'rita-gissa': 'drawing', skridskor: 'skating', skridskolopp: 'race', paketet: 'parcel'
}

it('bara minispel startar i menyn, utan mysterium', () => {
  const game = start()
  expect(game.mystery).toBeUndefined()
  for (const player of [undefined, 'a']) {
    const seen = view(game, player, 1000, undefined, players)
    expect(seen.mode).toBe('mini')
    expect(seen.menu?.map(item => item.id)).toEqual(MENU.map(item => item.id))
    expect(seen.menu?.every(item => item.open)).toBe(true)
    expect(seen.story).toBeUndefined()
    expect(seen).not.toHaveProperty('cast')
    expect(seen.wait).toBeUndefined()
    expect(seen.auction).toBeUndefined()
    expect(seen.framkommet).toBeUndefined()
    expect(seen.choices).toBeUndefined()
    expect(seen.guessOpen).toBe(false)
    expect(seen.call).toBeUndefined()
    expect(seen.accuse).toBeUndefined()
    expect(seen.narration).toBeUndefined()
  }
})

it('menyn har alla byggda minispel, och Rita-gissa går att välja redan vid två spelare', () => {
  expect(MENU.map(item => item.id)).toEqual(['would-you-rather', 'julcharader', 'gissa-tiden', 'sorteringskampen',
    'ballongtavling', 'reaktionsfoto', 'saker-pa-det-muntligt', 'bokstavsgroten', 'rita-gissa', 'skridskor', 'skridskolopp', 'paketet'])
  const two = start(['a', 'b'])
  expect(view(two, undefined, 1000, undefined, ['a', 'b']).menu?.filter(item => !item.open)).toEqual([])
  expect(play(two, { type: 'host', action: 'pick', minigame: 'rita-gissa' }, context(['a', 'b']))).toBeDefined()
})

it('det går inte att gå vidare i mysteriet från menyn', () => {
  const game = klar(start())
  for (const command of [
    { type: 'next', player: 'a' }, { type: 'guess', player: 'a', culprit: 'a', item: 'x', place: 'y', motive: 'z' }
  ] as Command[]) expect(play(game, command, context())).toBeUndefined()
  expect(game.menu).toBe(true)
})

describe.each(Object.keys(RUNNING) as (keyof typeof RUNNING)[])('%s', id => {
  const picked = () => pick(start(), id)
  const running = () => ready(picked())

  it('väljs från menyn, förbereds, spelas och slutar med resultatlistan och menyn', () => {
    const preparing = view(picked(), undefined, 1000, undefined, players)
    expect(preparing.menu).toBeUndefined()
    expect(preparing.preparation?.about).toBeTruthy()

    let game = running()
    expect(view(game, undefined, 1000, undefined, players)[RUNNING[id]]).toBeDefined()

    game = host(game, 'skip')
    expect(view(game).summary).toBe('outcome')
    expect(view(game).wait).toBeUndefined()

    game = klar(game)
    const list = view(game, undefined, 1000)
    expect(list.summary).toBe('scores')
    expect(list.result?.rows).toHaveLength(4)
    expect(list.result).toEqual({ rows: list.result!.rows })

    game = klar(game)
    expect(game.wait).toBeUndefined()
    expect(game.auction).toBeUndefined()
    expect(game.tips).toBeUndefined()
    // #1288 (ägaren 2026-12-30): de turbaserade spelas ett varv till, så att alla får köra två gånger.
    if (['gissa-tiden', 'sorteringskampen', 'ballongtavling', 'skridskolopp'].includes(id)) {
      expect(view(game, undefined, 1000, undefined, players).preparation).toMatchObject({ round: 2, rounds: 2 })
      expect(game.menu).toBeUndefined()
      game = klar(klar(host(ready(game), 'skip')))
      expect(view(game).preparation).toBeUndefined()
    }
    for (const player of [undefined, 'a']) {
      const seen = view(game, player, 1000, undefined, players)
      expect(seen.menu).toBeDefined()
      expect(seen[RUNNING[id]]).toBeUndefined()
      expect(seen.result).toBeUndefined()
      expect(seen.summary).toBeUndefined()
      expect(seen.auction).toBeUndefined()
    }
  })
})

it('poängen börjar om i varje minispel', () => {
  let game = pick(start(), 'bokstavsgroten')
  game = { ...game, coins: { a: 90 }, earned: { a: 90 } }
  // #1021: saldot börjar om på startpengarna.
  expect(pick(host(game, 'menu'), 'gissa-tiden').coins).toEqual({ a: 100, b: 100, c: 100, d: 100 })
  expect(pick(host(game, 'menu'), 'gissa-tiden').earned).toBeUndefined()
})

it('Would you rather väljs från menyn och slutar med resultatlistan och menyn', () => {
  let game = pick(start(), 'would-you-rather')
  // Presenteras först, som alla spel (#1132).
  expect(view(game).wyr).toBeUndefined()
  game = ready(game)
  expect(view(game).wyr).toBeDefined()
  expect(view(game).preparation).toBeUndefined()
  game = host(game, 'skip')
  expect(view(game).wyr).toBeUndefined()
  expect(view(game).summary).toBe('scores')
  expect(view(game).result?.rows).toHaveLength(4)
  game = klar(game)
  expect(view(game).menu).toBeDefined()
  expect(view(game).news).toBeUndefined()
  expect(view(game).auction).toBeUndefined()
})

// Ägaren 2027-01-01 (#1397): ”alla minispel summerar deltagarnas poäng från alla rundor”.
it.each(['gissa-tiden', 'sorteringskampen', 'ballongtavling', 'skridskolopp'] as const)('%s: resultatlistan efter andra varvet är summan av båda', id => {
  let game = host(ready(pick(start(), id)), 'skip')
  // Första varvet gav a 30.
  game = { ...game, coins: { ...game.coins, a: 130 }, earned: { a: 30 } }
  while (!view(game, undefined, 1000, undefined, players).preparation) game = klar(game)
  game = host(ready(game), 'skip')
  while (view(game).summary !== 'scores') game = klar(game)
  expect(view(game).result!.rows[0]).toMatchObject({ seat: 1, earned: 30, total: 130 })
})

it('TV:n kan gå tillbaka till menyn från förberedelsen', () => {
  const game = host(pick(start(), 'gissa-tiden'), 'menu')
  expect(view(game).menu).toBeDefined()
  expect(view(game).preparation).toBeUndefined()
  expect(play(game, { type: 'host', action: 'menu' }, context())).toBeUndefined()
})

it('slutar TV:n vänta på Redo när färre än två är redo, kommer menyn tillbaka', () => {
  const game = run(pick(start(), 'gissa-tiden'), { type: 'host', action: 'skip', step: 'preparation' })
  expect(view(game).menu).toBeDefined()
})

it('ett spel väljs bara från menyn, och inte under paus', () => {
  expect(play(pick(start(), 'gissa-tiden'), { type: 'host', action: 'pick', minigame: 'bokstavsgroten' }, context())).toBeUndefined()
  const paused = run(start(), { type: 'host', action: 'pause' })
  expect(play(paused, { type: 'host', action: 'pick', minigame: 'bokstavsgroten' }, context())).toBeUndefined()
  const full = run(newGame(), { type: 'start', players })
  expect(play(full, { type: 'host', action: 'pick', minigame: 'bokstavsgroten' }, context())).toBeUndefined()
})

it('valet är låst för kvällen, även om spelet börjar om', () => {
  for (const mode of ['mini', undefined] as const) {
    const again = host(run(newGame(), { type: 'start', players, mode }), 'restart')
    expect(view(again).phase).toBe('lobby')
    expect(view(again).mode).toBe(mode ?? 'full')
    const other = mode ? undefined : 'mini'
    expect(play(again, { type: 'start', players, mode: other }, context())).toBeUndefined()
    expect(play(again, { type: 'start', players, mode }, context())).toBeDefined()
  }
})

it('berättaren förklarar bara julcharader i förberedelsen', () => {
  expect(narration(pick(start(), 'julcharader'))).toBe('berattare-minispel')
  expect(narration(pick(start(), 'bokstavsgroten'))).toBeUndefined()
})

// #1021, ägaren 2026-12-27: i bara minispel börjar alla med 100 tomtepengar. Hela spelet ändras inte.
it('alla börjar med 100 tomtepengar i varje minispel, utan att de räknas som intjänade', () => {
  for (const id of ['would-you-rather', 'saker-pa-det-muntligt'] as const) {
    const game = pick(start(), id)
    expect(game.coins).toEqual({ a: 100, b: 100, c: 100, d: 100 })
    expect(game.earned).toBeUndefined()
    const scores = host(ready(game), 'skip')
    expect(scores.coins).toEqual({ a: 100, b: 100, c: 100, d: 100 })
  }
})

it('hela spelet börjar utan startpengar', () => {
  expect(run(newGame(), { type: 'start', players }).coins).toBeUndefined()
})
