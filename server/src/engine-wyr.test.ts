import { describe, expect, it } from 'vitest'
import { newGame, play, view, type Game } from './engine.js'

// Testgräns: spelmotorn via play() och view(). Efter introt spelas "Would you rather" (åtta frågor) innan första rundan.
const online = ['a', 'b', 'c']
const context = { now: 1000, online }

function toWyr(): Game {
  let game = play(newGame(), { type: 'start', players: online })!
  for (const player of online) game = play(game, { type: 'done', player })!
  return play(game, { type: 'next', player: 'a' }, context)!
}

function answerAll(game: Game, pick = 0, guess = 0) {
  for (const player of online) game = play(game, { type: 'wyr', player, pick, guess }, context)!
  return game
}

describe('Would you rather i spelmotorn', () => {
  it('startar efter introt och är kvar i introfasen med första frågan', () => {
    const game = toWyr()
    const tv = view(game, undefined, 1000, ['A', 'B', 'C'])
    expect(tv.phase).toBe('intro')
    expect(tv.wyr).toMatchObject({ question: 1, total: 8, stage: 'placing', answered: [] })
    expect(tv.wyr!.options).toHaveLength(5)
    // Frågans id styr vilka uppläsningsklipp telefonen spelar (#168).
    expect(tv.wyr!.questionId).toMatch(/^[1-8][A-E]$/)
    expect(tv.preparation).toBeUndefined()
  })

  it('visar varje spelare sin egen kompis och aldrig andras val före avslöjandet', () => {
    let game = toWyr()
    game = play(game, { type: 'wyr', player: 'a', pick: 2, guess: 1 }, context)!
    const mine = view(game, 'a').wyr!
    expect(mine.me).toMatchObject({ answered: true })
    expect([2, 3]).toContain(mine.me!.buddy)
    expect(view(game, undefined).wyr!.answered).toEqual([1])
    expect(JSON.stringify(view(game, 'b'))).not.toContain('"positions"')
    expect(JSON.stringify(view(game, undefined))).not.toContain('"positions"')
  })

  it('avslöjar var alla stod och träffarna när alla har svarat', () => {
    const game = answerAll(toWyr(), 1, 1)
    const tv = view(game, undefined, 1000, ['A', 'B', 'C']).wyr!
    expect(tv.stage).toBe('reveal')
    expect(tv.positions).toEqual({ 1: 1, 2: 1, 3: 1 })
    expect(tv.hits).toHaveLength(3)
  })

  it('går vidare först när alla anslutna har tryckt på nästa fråga', () => {
    const revealed = answerAll(toWyr())
    expect(play(toWyr(), { type: 'wyrnext', player: 'a' }, context)).toBeUndefined()
    let game = play(revealed, { type: 'wyrnext', player: 'b' }, context)!
    // Ännu inte alla: kvar på samma fråga, och TV:ns panel visar vem som är klar.
    expect(view(game, undefined).wyr).toMatchObject({ question: 1, stage: 'reveal', answered: [2] })
    expect(play(game, { type: 'wyrnext', player: 'b' }, context)).toBeUndefined()
    game = play(game, { type: 'wyrnext', player: 'a' }, context)!
    expect(view(game, undefined).wyr).toMatchObject({ question: 1, stage: 'reveal' })
    game = play(game, { type: 'wyrnext', player: 'c' }, context)!
    expect(view(game, undefined).wyr).toMatchObject({ question: 2, stage: 'placing', answered: [] })
  })

  it('en spelare som kopplar från efter avslöjandet stoppar inte de andra', () => {
    let game = answerAll(toWyr())
    const present = { now: 2000, online: ['a', 'b'] }
    game = play(game, { type: 'wyrnext', player: 'a' }, context)!
    game = play(game, { type: 'wyrnext', player: 'b' }, present)!
    expect(view(game, undefined).wyr).toMatchObject({ question: 2, stage: 'placing' })
  })

  it('går till första rundan efter åttonde frågan', () => {
    let game = toWyr()
    for (let question = 0; question < 8; question++) {
      game = answerAll(game)
      for (const player of online) game = play(game, { type: 'wyrnext', player }, context)!
    }
    // Först resultatlistan (#760), sedan skärmen med vad som har hänt (#946).
    expect(view(game, undefined)).toMatchObject({ phase: 'round-2', summary: 'scores' })
    game = play(game, { type: 'host', action: 'skip' }, context)!
    expect(view(game, undefined)).toMatchObject({ phase: 'round-2', news: true })
    game = play(game, { type: 'host', action: 'skip' }, context)!
    const tv = view(game, undefined)
    expect(tv.phase).toBe('round-2')
    expect(tv.wyr).toBeUndefined()
    // Redo-steget kommer efter de tre minuterna före minispelet (#322).
    expect(tv.wait).toMatchObject({ after: false })
    expect(view(play(game, { type: 'host', action: 'skip' }, context)!, undefined).preparation).toBeDefined()
  })

  it('sparar spelarnas poäng per drag när frågorna är klara, och visar dem aldrig i vyn', () => {
    let game = toWyr()
    for (let question = 0; question < 8; question++) {
      game = answerAll(game, 3)
      for (const player of online) game = play(game, { type: 'wyrnext', player }, context)!
    }
    expect(game.traits).toEqual({ a: [0, 0, 0, 8, 0], b: [0, 0, 0, 8, 0], c: [0, 0, 0, 8, 0] })
    expect(JSON.stringify(view(game, 'a'))).not.toContain('traits')
  })

  it('TV:n kan hoppa över hela Would you rather', () => {
    const game = play(toWyr(), { type: 'host', action: 'skip' }, context)!
    expect(view(game, undefined).phase).toBe('round-2')
  })

  it('alven som pratat klart startar inte om Would you rather, och paus stoppar svar', () => {
    const game = toWyr()
    expect(play(game, { type: 'host', action: 'introdone' }, context)).toBeUndefined()
    const paused = play(game, { type: 'pause', player: 'a' }, context)!
    expect(play(paused, { type: 'wyr', player: 'b', pick: 0, guess: 0 }, context)).toBeUndefined()
  })

  it('en frånkopplad spelare stoppar inte avslöjandet', () => {
    let game = toWyr()
    const present = { now: 2000, online: ['a', 'b'] }
    game = play(game, { type: 'wyr', player: 'a', pick: 0, guess: 0 }, present)!
    game = play(game, { type: 'wyr', player: 'b', pick: 0, guess: 0 }, present)!
    expect(view(game, undefined).wyr!.stage).toBe('reveal')
  })

  it('synk utan kommando avslöjar när de som inte svarat har kopplat från', () => {
    let game = toWyr()
    for (const player of ['a', 'b']) game = play(game, { type: 'wyr', player, pick: 0, guess: 0 }, context)!
    expect(view(game, undefined).wyr!.stage).toBe('placing')
    game = play(game, { type: 'sync' }, { now: 2000, online: ['a', 'b'] })!
    expect(view(game, undefined).wyr!.stage).toBe('reveal')
  })

  it('synk går vidare när de som inte tryckt på nästa fråga har kopplat från', () => {
    let game = answerAll(toWyr())
    for (const player of ['a', 'b']) game = play(game, { type: 'wyrnext', player }, context)!
    game = play(game, { type: 'sync' }, { now: 2000, online: ['a', 'b'] })!
    expect(view(game, undefined).wyr).toMatchObject({ question: 2, stage: 'placing' })
  })
})

it('betalar gissaren 50 och den rätt gissade 10 när en av tre träffar', () => {
  let game = toWyr()
  const buddy = game.wyr!.buddies.a
  for (const player of online) {
    game = play(game, { type: 'wyr', player, pick: 0, guess: player === 'a' ? 0 : 1 }, context)!
  }
  expect(game.coins).toEqual({ a: 50, [buddy]: 10 })
})

it('summerar två träffar per fråga, behåller saldot vid miss och betalar inte igen vid synk eller nytt svar', () => {
  let game = toWyr()
  for (const [guess, balance] of [[0, 60], [1, 60], [0, 120]]) {
    game = answerAll(game, 0, guess)
    expect(play(game, { type: 'wyr', player: 'a', pick: 0, guess }, context)).toBeUndefined()
    game = play(game, { type: 'sync' }, { ...context, online: ['a', 'b'] })!
    game = play(game, { type: 'sync' }, context)!
    expect(game.coins).toEqual({ a: balance, b: balance, c: balance })
    for (const player of online) game = play(game, { type: 'wyrnext', player }, context)!
  }
})

it('betalar när frånkoppling avslöjar frågan, bara en gång även vid återanslutning', () => {
  let game = toWyr()
  for (const player of ['a', 'b']) game = play(game, { type: 'wyr', player, pick: 0, guess: 0 }, context)!
  expect(game.coins).toBeUndefined()
  game = play(game, { type: 'sync' }, { ...context, online: ['a', 'b'] })!
  // Vem som är gissare slumpas, så här kontrolleras beloppen oavsett par. Regeln per person testas i wyr.test.ts.
  const amounts = Object.values(game.coins!).sort((x, y) => x - y)
  expect(amounts).toEqual([10, 50])
  expect(play(game, { type: 'sync' }, context)!.coins).toEqual(game.coins)
})

it('startar inte en ny fråga där den sista spelaren får gissa på sig själv', () => {
  let game = answerAll(toWyr())
  for (const player of ['a', 'b']) game = play(game, { type: 'leave', player }, context)!
  game = play(game, { type: 'wyrnext', player: 'c' }, context)!
  expect(game.wyr).toBeUndefined()
  expect(game.coins).toEqual({ c: 60 })
})

it('visar ingen belöningsskylt för någon som lämnat innan avslöjandet', () => {
  let game = play(toWyr(), { type: 'wyr', player: 'a', pick: 0, guess: 0 }, context)!
  game = play(game, { type: 'leave', player: 'a' }, context)!
  for (const player of ['b', 'c']) game = play(game, { type: 'wyr', player, pick: 0, guess: 0 }, context)!
  expect(view(game, undefined).wyr?.positions).toEqual({ 2: 0, 3: 0 })
  expect(game.coins).not.toHaveProperty('a')
})
