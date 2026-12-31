import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { NISSE_IDS } from './nisseTexter.js'
import { sampleCatalogue } from './story-blocks.js'
import { createMystery } from './mystery.js'

const players = ['a', 'b', 'c']

function run(game: Game, ...commands: Command[]) {
  for (const command of commands) {
    const next = play(game, command)
    expect(next, JSON.stringify(command)).toBeDefined()
    game = next!
  }
  return game
}

// Spelar igenom rundorna utan minispel tills spelet står i den angivna fasen.
function reach(phase: Game['phase'], coins = 50): Game {
  let game = run(newGame(), { type: 'start', players })
  while (game.phase !== phase) {
    game = run(game, ...players.map(player => ({ type: 'done', player }) as Command), { type: 'next', player: 'a' })
  }
  return { ...game, coins: Object.fromEntries(players.map(p => [p, coins])) }
}

describe('tidig gissning', () => {
  it('en felaktig gissning efter sjätte minispelet är gratis och ger antal rätt', () => {
    const game = reach('round-7')
    const { culprit } = game.mystery!.solution
    // Rätt skyldig, övriga tre delar fel: exakt en av fyra är rätt.
    const guessed = run(game, { type: 'guess', player: 'a', culprit, item: 'fel', place: 'fel', motive: 'fel' })
    expect(guessed.coins).toEqual({ a: 50, b: 50, c: 50 })
    expect(guessed.guesses).toEqual([{ player: 'a', correct: 1 }])
  })

  it.each(['intro', 'round-2', 'round-3', 'round-4', 'round-5', 'round-6'] as const)('är låst i %s före sjätte minispelets slut', phase => {
    const game = reach(phase)
    expect(play(game, { type: 'guess', player: 'a', culprit: 'a', item: 'x', place: 'x', motive: 'x' })).toBeUndefined()
    expect(view(game, 'a').guess).toBeUndefined()
  })

  it('öppnas så fort sjätte minispelet är slut', () => {
    const minigame = { actor: 'a', participants: players, prompt: 'x', played: [], deadline: 0, finished: true, list: 'family' as const, cards: {}, correct: [] }
    const game = { ...reach('round-6'), minigame }
    expect(view(game, 'a').guess).toMatchObject({ canGuess: true })
    expect(run(game, { type: 'guess', player: 'a', culprit: 'a', item: 'x', place: 'x', motive: 'x' }).guesses).toHaveLength(1)
  })

  it.each(['round-7', 'round-8', 'round-9', 'round-10'] as const)('är öppen i %s', phase => {
    expect(view(reach(phase), 'a').guess).toMatchObject({ canGuess: true })
  })

  it('kräver inga tomtepengar: både 0 och inget saldo räcker', () => {
    const guess = { type: 'guess', player: 'a', culprit: 'a', item: 'x', place: 'x', motive: 'x' } as const
    expect(run(reach('round-7', 0), guess).coins?.a).toBe(0)
    expect(run({ ...reach('round-7'), coins: undefined }, guess).guesses).toHaveLength(1)
  })

  it('ger ett tidigt försök per spelare; en annan spelare kan fortfarande gissa', () => {
    const guess = (player: string) => ({ type: 'guess', player, culprit: 'a', item: 'x', place: 'x', motive: 'x' }) as const
    const once = run(reach('round-7'), guess('a'))
    expect(play(once, guess('a'))).toBeUndefined()
    const both = run(once, guess('b'))
    expect(both.guesses?.map(g => g.player)).toEqual(['a', 'b'])
    expect(both.coins).toEqual({ a: 50, b: 50, c: 50 })
  })
})

describe('gissningsvyn', () => {
  it('skickar alltid läget guessOpen, även när gissningen är stängd, till spelare och åskådare', () => {
    expect(view(newGame(), 'a').guessOpen).toBe(false)
    expect(view(reach('round-6'), 'a').guessOpen).toBe(false)
    expect(view(reach('round-6')).guessOpen).toBe(false)
    expect(view(reach('round-7'), 'a').guessOpen).toBe(true)
    expect(view(reach('round-7')).guessOpen).toBe(true)
  })

  it('visas först när gissning är öppen, om spelaren kan gissa och försök kvar, utan kostnad', () => {
    expect(view(reach('round-6'), 'a').guess).toBeUndefined()
    expect(view(reach('round-7'), 'a').guess).toMatchObject({ canGuess: true, attemptsLeft: 1 })
    expect(view(reach('round-7', 0), 'a').guess).toMatchObject({ canGuess: true, attemptsLeft: 1 })
    expect(view(reach('round-7'), 'a').guess).not.toHaveProperty('cost')
    const guessed = run(reach('round-7'), { type: 'guess', player: 'a', culprit: 'a', item: 'x', place: 'x', motive: 'x' })
    expect(view(guessed, 'a').guess).toMatchObject({ canGuess: false, attemptsLeft: 0 })
    expect(view(guessed, 'b').guess).toMatchObject({ canGuess: true, attemptsLeft: 1 })
  })

  it('visar antal rätt för alla efter en felgissning, aldrig kombinationen', () => {
    const reached = reach('round-7')
    const { solution } = reached.mystery!
    // Platsen man står på visas öppet och lottas skilt från lösningen (#1116). Slumpen får inte göra dem lika här.
    const elsewhere = sampleCatalogue.packs[0]!.places.find(place => place !== solution.place)!
    const base = { ...reached, places: reached.places!.map(() => elsewhere) }
    const game = run(base, { type: 'guess', player: 'b', culprit: solution.culprit, item: 'fel', place: 'fel', motive: 'fel' })
    const expected = [{ seat: 2, correct: 1 }]
    expect(view(game).guessResults).toEqual(expected)
    expect(view(game, 'a').guessResults).toEqual(expected)
    expect(view(game, 'b').guessResults).toEqual(expected)
    // Valen i `guess` och `choices` (beslut 2026-12-23, #576) listar hela utbudet med flit; allt annat får inte innehålla lösningen.
    // Larmet är samma text vad lösningen än är, och ledtrådarna nämner det de utesluter (testas i clues.test.ts). Sedan de
    // godkända föremålen (#904) kan båda innehålla samma ord som lösningen, till exempel ”bjällra”.
    const withoutOptions = (v: ReturnType<typeof view>) => ({ ...v, guess: undefined, choices: undefined, alarm: undefined, clues: undefined })
    const everything = JSON.stringify([view(game), view(game, 'a'), view(game, 'b')].map(withoutOptions))
    for (const secret of [solution.item, solution.place, solution.motive]) expect(everything).not.toContain(secret)
    expect(everything).not.toContain('"solution"')
  })

  it('röjer inte en helt rätt gissning för övriga (vinsten hanteras i #123)', () => {
    const base = reach('round-7')
    const game = run(base, { type: 'guess', player: 'b', ...base.mystery!.solution })
    expect(view(game).guessResults).toBeUndefined()
    expect(view(game, 'a').guessResults).toBeUndefined()
  })
})

describe('valen i gissningsvyn', () => {
  it('erbjuder alla nissar och alla föremål, platser och motiv i mysteriets berättelsepaket', () => {
    const game = reach('round-7')
    const pack = sampleCatalogue.packs.find(p => p.id === game.mystery!.packId)!
    expect(view(game, 'a').guess?.options).toEqual({
      culprit: [...NISSE_IDS], item: pack.items, place: pack.places, motive: pack.motives
    })
  })
})

describe('rätt tidig gissning', () => {
  it('avslutar spelet i förtid: fasen blir final och gissaren är vinnare', () => {
    const base = reach('round-7')
    const game = run(base, { type: 'guess', player: 'b', ...base.mystery!.solution })
    expect(game.phase).toBe('final')
    expect(game.winner).toBe('b')
  })

  it('efter avslutet avvisas gissningar, Klar och Nästa, men vinnaren ligger fast', () => {
    const base = reach('round-7')
    const game = run(base, { type: 'guess', player: 'b', ...base.mystery!.solution })
    expect(play(game, { type: 'guess', player: 'a', ...base.mystery!.solution })).toBeUndefined()
    expect(play(game, { type: 'done', player: 'a' })).toBeUndefined()
    expect(play(game, { type: 'next', player: 'a' })).toBeUndefined()
    expect(game.winner).toBe('b')
  })
})

describe('vinnaren i vyn', () => {
  it('syns för alla (även TV:n) först när spelet har avslutats; lösningen når inga mobiler', () => {
    const base = reach('round-7')
    const { solution } = base.mystery!
    const early = run(base, { type: 'guess', player: 'a', culprit: solution.culprit, item: 'fel', place: 'fel', motive: 'fel' })
    for (const v of [view(early), view(early, 'a'), view(early, 'b')]) expect(v.winner).toBeUndefined()
    const game = run(base, { type: 'guess', player: 'b', ...solution })
    for (const v of [view(game), view(game, 'a'), view(game, 'b')]) {
      expect(v.winner).toBe(2)
      expect(v.phase).toBe('final')
      expect(v.guess).toBeUndefined()
      expect(v.guessResults).toBeUndefined()
      // TV:ns avslöjande (#128) är enda stället lösningen får finnas, och först nu när vinnaren är utsedd.
      // `choices` listar hela utbudet med flit (beslut 2026-12-23, #576) och är lika före och efter vinsten.
      expect(v.choices).toEqual(v.me && view(base, 'a').choices)
      const shown = { ...v, reveal: undefined, choices: undefined, alarm: undefined, clues: undefined }
      for (const secret of [solution.item, solution.place, solution.motive]) expect(JSON.stringify(shown)).not.toContain(secret)
    }
    for (const v of [view(game, 'a'), view(game, 'b')]) expect(v.reveal).toBeUndefined()
    for (const v of [view(early), view(early, 'a')]) expect(v.reveal).toBeUndefined()
  })
})

// #222 – spelarens alternativ ska ligga kvar när sessionen laddas om.
it('visar tio platser med exakt ett rätt svar och bevarar alternativen', () => {
  const game = reach('round-7')
  const options = view(game, 'a').guess!.options
  expect(new Set(options.place).size).toBe(10)
  expect(options.place.filter(place => place === game.mystery!.solution.place)).toHaveLength(1)
  expect(view(JSON.parse(JSON.stringify(game)), 'a').guess!.options).toEqual(options)
})

// De tio godkända motiven (docs/specs/GISSNING_FINAL_SPEC.md, #222).
const motiven = ['Hade bråttom', 'Bus som gick fel', 'Ville få en kompis', 'Ville ha samma sak',
  'Ville hjälpa till', 'Var nyfiken', 'Ville överraska', 'Blev rädd', 'Blev arg', 'Förstod fel']

it('visar tio motiv med exakt ett rätt svar, lika för alla lösningar', () => {
  const rätta = new Set<string>()
  for (const [i] of motiven.entries()) {
    // Ett mysterium utan fast förklaring (#1275), så att motivet lottas.
    const open = { ...sampleCatalogue, packs: sampleCatalogue.packs.map(pack => ({ ...pack, answer: undefined })) }
    const result = createMystery(open, {
      tone: 'family', profiles: [{ player: 'a' }, { player: 'b' }]
    }, size => size === motiven.length ? i : 0)
    if (!result.ok) throw new Error(result.rule)
    const game = reach('round-7')
    const { motive } = view({ ...game, mystery: result.mystery }, 'a').guess!.options
    expect(motive).toEqual(motiven)
    expect(motive.filter(m => m === result.mystery.solution.motive)).toHaveLength(1)
    rätta.add(result.mystery.solution.motive)
  }
  expect([...rätta]).toEqual(motiven)
})

it('behåller barnmysteriets sparade motiv även när katalogen ändras', () => {
  const game = reach('round-7')
  const saved = structuredClone(game)
  const motives = ['bus', 'misstag']
  saved.mystery!.plan[3].motives = motives
  expect(view(saved, 'a').guess!.options.motive).toEqual(motives)
  for (const pack of sampleCatalogue.packs.filter(p => p.tone === 'family')) {
    expect(pack.motives).toEqual(motiven)
  }
})

it('startar utan valt tonläge med barnvänlig ton och barnmotiv', () => {
  const game = play(newGame(), { type: 'start', players: ['a', 'b'] })!
  expect(game.mystery!.tone).toBe('family')
  expect(game.mystery!.plan[3].motives).toEqual(motiven)
})

// #576: `choices` i vyn är alternativen till misstankarna, från att spelet börjar. Aldrig vilket som är rätt.
describe('alternativ till misstankarna', () => {
  it('finns för spelarna från att spelet börjar, utan att öppna gissningen', () => {
    expect(view(newGame(), 'a').choices).toBeUndefined()
    const game = reach('intro')
    const pack = sampleCatalogue.packs.find(p => p.id === game.mystery!.packId)!
    expect(view(game, 'a').choices).toEqual({ item: pack.items, place: pack.places, motive: pack.motives })
    expect(view(game, 'a').guess).toBeUndefined()
    expect(view(game).choices).toBeUndefined()
    expect(view(game, 'främling').choices).toBeUndefined()
  })

  it.each(['intro', 'round-2', 'round-7', 'final'] as const)('vyn i %s är densamma vilken lösningen än är', phase => {
    const game = reach(phase)
    const { item, place, motive } = view(game, 'a').choices!
    const views = item.flatMap((_, i) => players.map(culprit => {
      const solution = { culprit, item: item[i], place: place[i], motive: motive[i] }
      return JSON.stringify(view({ ...game, mystery: { ...game.mystery!, solution } }, 'a', 0))
    }))
    expect(views.length).toBeGreaterThan(1)
    expect(new Set(views).size).toBe(1)
    expect(views[0]).not.toContain('solution')
  })
})

// #441: gissningen går alltid att öppna från marginalen när den är upplåst, även medan något pågår.
describe('gissning medan något pågår (#441)', () => {
  const guess = { type: 'guess', player: 'a', culprit: 'a', item: 'x', place: 'x', motive: 'x' } as const
  const minigame = { actor: 'b', participants: players, prompt: 'x', played: [], deadline: 0, finished: false, list: 'family' as const, cards: {}, correct: [] }
  const under: [string, Partial<Game>][] = [
    ['ett pågående minispel', { minigame }],
    ['förberedelsen', { ready: [] }],
    ['väntan före minispelet', { wait: { deadline: 1, after: false } }]
  ]

  it.each(under)('tas emot under %s och det som pågår fortsätter', (_, pagar) => {
    const game = { ...reach('round-7'), ...pagar }
    const guessed = run(game, guess)
    expect(guessed).toEqual({ ...game, guesses: [expect.objectContaining({ player: 'a' })] })
  })

  it.each(under)('en helt rätt gissning under %s avslutar spelet och det som pågick', (_, pagar) => {
    const game = { ...reach('round-7'), ...pagar }
    const guessed = run(game, { type: 'guess', player: 'a', ...game.mystery!.solution })
    expect(guessed).toMatchObject({ phase: 'final', winner: 'a' })
    for (const kvar of ['minigame', 'ready', 'wait', 'timing'] as const) expect(guessed[kvar]).toBeUndefined()
  })

  it('är fortfarande stängd under paus', () => {
    expect(play({ ...reach('round-7'), paused: true }, guess)).toBeUndefined()
  })

  it('är fortfarande stängd under sjätte minispelet', () => {
    expect(play({ ...reach('round-6'), minigame }, guess)).toBeUndefined()
  })
})

// #1367: spelbokens logg får inte försvinna mellan två rundor eller för den som står över.
describe('loggen över gissningar', () => {
  it('finns kvar i vyn mellan två rundor', () => {
    const reached = reach('round-7')
    const game = run({ ...reached, mystery: reached.mystery }, { type: 'guess', player: 'a', culprit: 'a', item: 'x', place: 'x', motive: 'x' })
    const between = { ...game, between: { round: 2, rounds: 3 } } as unknown as Game
    expect(view(between, 'b').guessResults).toEqual([{ seat: 1, correct: 0 }])
  })
})
