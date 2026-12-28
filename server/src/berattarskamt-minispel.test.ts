import { describe, expect, it } from 'vitest'
import { newGame, view, type Game } from './engine.js'
import { play } from './testPlay.js'
import { narration, narrationManuscript } from './narration.js'
import { comment, nudged, TIP_WAIT } from './quips.js'

// #1115: skämt och tips till en viss nisse i alla minispel. Testgräns: comment() och nudged() med tillstånden före och
// efter, och play()/view() för ett helt förlopp.
const context = { now: 100000, online: ['a', 'b'], draw: () => 0 }
const base: Game = { ...newGame(), phase: 'round-2', players: ['a', 'b'] }
const game = (more: object) => ({ ...base, ...more }) as Game
const after = (before: object, next: object, talking?: string) => comment(game(before), game(next), context, talking).quip

const minigame = { actor: 'a', participants: ['b'], correct: [] as string[], finished: false }
const bet = { queue: ['b'], stage: 'running', finished: false }
const turn = { drawer: 'a', nr: 1, stage: 'drawing', correct: [] as string[], strokes: [] }
const letters = { deadline: 5, players: { a: { solved: [] }, b: { solved: [] } } }

/** Spel, före, efter, vem och vilken sorts replik. */
const EVENTS: [string, object, object, string, string][] = [
  ['julcharader: rätt gissat', { minigame }, { minigame: { ...minigame, correct: ['b'] } }, 'b', 'charad-gissat'],
  ['paketet smäller', { parcel: { round: 1, holder: 'b', stage: 'playing' } }, { parcel: { round: 1, holder: 'b', stage: 'boom' } }, 'b', 'paket'],
  ['Sorteringskampen: först klar', { sorting: { round: 1, stops: [] } }, { sorting: { round: 1, stops: [{ player: 'b', at: 1 }] } }, 'b', 'sort'],
  ['Säker på det?: klarat', { bet }, { bet: { ...bet, stage: 'result', attempt: { cleared: true } } }, 'b', 'saker-klarat'],
  ['Säker på det?: missat', { bet }, { bet: { ...bet, stage: 'result', attempt: { cleared: false } } }, 'b', 'saker-miss'],
  ['Bokstavsgröten: första ordet', { letters }, { letters: { ...letters, players: { ...letters.players, b: { solved: [{ word: 0 }] } } } }, 'b', 'bokstav'],
  ['Would you rather: rätt gissning', { wyr: { index: 0, stage: 'placing', picks: {}, guesses: {}, buddies: { b: 'a' } } }, { wyr: { index: 0, stage: 'reveal', picks: { a: 1 }, guesses: { b: 1 }, buddies: { b: 'a' } } }, 'b', 'wyr'],
  ['Rita-gissa: rätt gissat', { drawing: [turn] }, { drawing: [{ ...turn, correct: ['b'] }] }, 'b', 'rita-gissat']
]

/** Spel, tillstånd, vem och vilket tips. */
const TIPS: [string, object, string, string][] = [
  ['julcharader: ingen har gissat', { minigame }, 'a', 'charad'],
  ['Would you rather: sist kvar', { wyr: { index: 0, stage: 'placing', picks: { a: 1 }, buddies: { a: 'b', b: 'a' } } }, 'b', 'wyr'],
  ['Reaktionsfoto: inget foto', { reaction: { phrase: 'x', phase: 'photos', players: ['a', 'b'], submitted: ['a'] } }, 'b', 'foto'],
  ['Säker på det?: har inte börjat', { bet: { ...bet, stage: 'ready' } }, 'b', 'saker'],
  ['Bokstavsgröten: inget ord än', { letters: { ...letters, players: { a: { solved: [{ word: 0 }] }, b: { solved: [] } } } }, 'b', 'bokstav'],
  ['Rita-gissa: tom tavla', { drawing: [turn] }, 'a', 'rita']
]

describe('skämt vid en tydlig händelse', () => {
  it.each(EVENTS)('%s', (_, before, next, player, sort) => {
    const quip = after(before, next)!
    expect(quip.player).toBe(player)
    expect(quip.clip).toMatch(new RegExp(`^berattare-${sort}-\\d$`))
    expect(narrationManuscript()[quip.clip]).toBeTruthy()
    expect(narration(game({ ...next, quip }))).toBe(quip.clip)
  })

  it('säger högst en replik per omgång', () => {
    const first = comment(game({ minigame }), game({ minigame: { ...minigame, correct: ['b'] } }), context)
    const second = comment(first, { ...first, minigame: { ...minigame, correct: ['b', 'a'] } } as Game, { ...context, now: context.now + 60000 })
    expect(second.quip).toEqual(first.quip)
  })

  it('kommer aldrig ovanpå annan berättartext, och den texten spelas inte om efteråt', () => {
    const next = { minigame: { ...minigame, correct: ['b'] } }
    expect(after({ minigame }, next, 'berattare-charad')).toBeUndefined()
    const quip = after({ minigame }, { ...next, told: 'berattare-charad' }, 'berattare-charad')!
    expect(quip).toBeDefined()
    expect(narration(game({ ...next, quip: { ...quip, done: true } }))).toBeUndefined()
  })

  // #514, #529, #760: på resultatlistorna är berättaren tyst, så att texten inte täcker dem. Det står fast.
  it.each<[string, object]>([['listan', { summary: 'scores' }], ['Gissa tidens utfall', { timing: { start: 1, finished: true } }],
    ['Sorteringskampens utfall', { sorting: { round: 1, stops: [], finished: true } }]])('tiger när %s visas', (_, shown) => {
    const quip = after({ minigame }, { minigame: { ...minigame, correct: ['b'] } })!
    expect(narration(game({ ...shown, quip }))).toBeUndefined()
  })

  it('säger inget när inget har hänt', () => {
    expect(after({ minigame }, { minigame })).toBeUndefined()
  })
})

describe('tips när någon har kört fast', () => {
  it.each(TIPS)('%s', (_, state, player, sort) => {
    const waiting = comment(game({}), game(state), context)
    expect(waiting.nudge!.at).toBe(context.now + TIP_WAIT[sort as keyof typeof TIP_WAIT])
    const quip = nudged(waiting, { ...context, now: waiting.nudge!.at }).quip!
    expect(quip.player).toBe(player)
    expect(quip.clip).toMatch(new RegExp(`^berattare-tips-${sort}-\\d$`))
    expect(narrationManuscript()[quip.clip]).toBeTruthy()
  })

  it('kommer inte när det redan går bra', () => {
    const waiting = comment(game({}), game({ minigame: { ...minigame, correct: ['b'] } }), context)
    expect(nudged(waiting, { ...context, now: waiting.nudge!.at }).quip).toBeUndefined()
  })
})

it('paketet smäller: berättaren säger vem, när paketets egen text är sagd', () => {
  const players = ['a', 'b']
  let now = 1000
  const ctx = () => ({ now, online: players, draw: () => 0 })
  let spel: Game = play(newGame(), { type: 'start', players, mode: 'mini' }, ctx())!
  spel = play(spel, { type: 'host', action: 'pick', minigame: 'paketet' }, ctx())!
  for (const player of players) spel = play(spel, { type: 'ready', phase: spel.phase, player }, ctx())!
  spel = play(spel, { type: 'narrated', clip: view(spel, undefined, now).narration! }, ctx())!
  now = spel.parcel!.bangAt
  spel = play(spel, { type: 'timeout' }, ctx())!
  const shown = view(spel, undefined, now, ['Pulka-Nisse', 'Kanel-Nisse'])
  expect(shown.skamt?.seat).toBe(players.indexOf(spel.parcel!.holder) + 1)
  expect(shown.narration).toMatch(/^berattare-namn-\d+\+berattare-paket-1$/)
})

// Ägaren 2026-12-28: ”skämten får inte avbryta spelet”.
describe('skämtet avbryter ingenting', () => {
  const quip = { clip: 'berattare-charad-gissat-1', at: context.now, phase: base.phase, player: 'b', over: 'berattare-charad' }
  const said = { minigame: { ...minigame, correct: ['b'] }, told: 'berattare-charad', quip }

  it('står för sig, så att berättarens textruta är orörd och ingen mobil ber om tystnad', () => {
    const shown = view(game(said), undefined, context.now)
    expect(shown.skamt).toEqual({ text: narrationManuscript()[quip.clip], seat: 2 })
    expect(shown.narrationText).toBe(narrationManuscript()['berattare-charad'])
    expect(shown.narrating).toBeUndefined()
    expect(view(game(said), 'a', context.now).narrating).toBeUndefined()
  })

  it('viker när spelet har något nytt att säga, och kommer inte tillbaka', () => {
    const next = comment(game(said), game({ ...said, minigame: undefined, parcel: { round: 1, stage: 'playing' } }), context, 'berattare-paketet')
    expect(next.quip!.done).toBe(true)
    expect(narration(next)).toBe('berattare-paketet')
  })

  it.each([['paus', { paused: true }], ['resultatlista', { summary: {} }], ['ny fas', { phase: 'round-3' }]])('spelas inte upp i efterhand: %s', (_, stop) => {
    expect(comment(game(said), game({ ...said, ...stop }), context).quip!.done).toBe(true)
  })

  it('väntar inte på sin tur i skridskoloppet: talar berättaren blir det inget skämt', () => {
    const race = (out: object | undefined) => ({ race: { racers: { a: { out }, b: {} } } })
    expect(after(race(undefined), race({ ms: 1 }), 'berattare-forbered')).toBeUndefined()
    expect(after(race(undefined), { ...race({ ms: 1 }), told: 'berattare-forbered' }, 'berattare-forbered')).toBeDefined()
  })
})
