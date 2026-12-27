import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { devJump } from './devJump.js'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { narration } from './narration.js'
import { PHRASES } from './reactionPhrases.js'
import { reactionCloses } from './reaction.js'

// Reaktionsfoto (#529) i spelmotorn: en fras från nedräkning till att fotona har visats.
const players = ['a', 'b', 'c']
const NOW = 1_000_000

const started = () => devJump(newGame(), players, 'reaction', NOW)!
const run = (game: Game, command: Command, now: number, online = players) => play(game, command, { now, online })
const timeout = (game: Game, now: number) => run(game, { type: 'timeout' }, now)!
const submitted = (game: Game, ids: string[]): Game => ({ ...game, reaction: { ...game.reaction!, submitted: ids } })

describe('fraser', () => {
  it('slumpas ur fraserna i specen', () => {
    const file = readFileSync(new URL('../../docs/specs/minispel/REAKTIONSFOTO_FRASER.md', import.meta.url), 'utf8')
    expect(PHRASES).toEqual([...file.matchAll(/^\d+\. (.+)$/gm)].map(match => match[1]))
    expect(PHRASES).toContain(started().reaction!.phrase)
  })
})

describe('en fras', () => {
  it('räknar ner, tar emot i 40 sekunder, visar varje foto i 2 sekunder och går sedan till fönstret efter', () => {
    let game = started()
    expect(view(game, undefined, NOW).reaction).toEqual({ stage: 'countdown', phrase: game.reaction!.phrase, clip: `reaktion-${PHRASES.indexOf(game.reaction!.phrase) + 1}`, remaining: 10000 })
    expect(run(game, { type: 'timeout' }, NOW + 9999)).toBeUndefined()

    game = timeout(game, NOW + 10000)
    expect(view(game, 'a', NOW + 15000).reaction).toMatchObject({ stage: 'photos', remaining: 35000, me: { sent: false } })
    expect(reactionCloses(game.reaction!)).toBe(NOW + 50000)

    game = timeout(submitted(game, ['b', 'a']), NOW + 50000)
    expect(view(game, undefined, NOW + 50000).reaction).toMatchObject({ stage: 'showing' })
    expect(view(game, 'a', NOW + 50000).reaction!.me).toEqual({ sent: true })
    // Två foton, 2 sekunder var, och en sekund för att hinna hämta dem.
    expect(reactionCloses(game.reaction!)).toBe(NOW + 55000)
    expect(run(game, { type: 'timeout' }, NOW + 54999)).toBeUndefined()

    game = timeout(game, NOW + 55000)
    expect(view(game, undefined, NOW + 55000)).toMatchObject({ reaction: { stage: 'done' }, summary: 'outcome' })
    // Förbi utfallet och resultatlistan (#760).
    game = run(run(game, { type: 'host', action: 'skip' }, NOW + 55000)!, { type: 'host', action: 'skip' }, NOW + 55000)!
    expect(view(game, undefined, NOW + 55000)).toMatchObject({ wait: { after: true } })
  })

  it('pekar aldrig ut vem som saknar foto', () => {
    const game = submitted(timeout(started(), NOW + 10000), ['a'])
    for (const player of [undefined, 'b']) {
      expect(Object.keys(view(game, player, NOW + 20000).reaction!).sort()).toEqual(player ? ['clip', 'me', 'phrase', 'remaining', 'stage'] : ['clip', 'phrase', 'remaining', 'stage'])
    }
  })

  it('är tyst, går inte att pausa och går inte att gå förbi medan den pågår', () => {
    const game = timeout(started(), NOW + 10000)
    expect(narration(game)).toBeUndefined()
    expect(run(game, { type: 'pause', player: 'a' }, NOW + 11000)).toBeUndefined()
    expect(run(game, { type: 'host', action: 'pause' }, NOW + 11000)).toBeUndefined()
    expect(run(game, { type: 'done', player: 'a' }, NOW + 11000)).toBeUndefined()
  })

  it('tar bort den som lämnar ur frasen', () => {
    const game = submitted(timeout(started(), NOW + 10000), ['a'])
    const after = run(game, { type: 'leave', player: 'a' }, NOW + 11000)!
    expect(after.reaction).toMatchObject({ players: ['b', 'c'], submitted: [] })
  })

  it('avbryts av hoppa över och börja om', () => {
    const game = timeout(started(), NOW + 10000)
    expect(run(game, { type: 'host', action: 'skip' }, NOW + 11000)!.reaction!.finished).toBe(true)
    expect(run(game, { type: 'host', action: 'restart' }, NOW + 11000)!.reaction).toBeUndefined()
  })
})
