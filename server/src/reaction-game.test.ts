import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { devJump } from './devJump.js'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { narration } from './narration.js'
import { PHRASES } from './reactionPhrases.js'
import { newVault, pruneVault, reactionCloses } from './reaction.js'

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
    expect(view(game, undefined, NOW).reaction).toEqual({ stage: 'countdown', phrase: game.reaction!.phrase, remaining: 10000 })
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

    // Två foto: efter visningen följer röstfasen (#530), som varar i 40 sekunder.
    game = timeout(game, NOW + 55000)
    expect(view(game, undefined, NOW + 55000).reaction).toMatchObject({ stage: 'voting', remaining: 40000 })
    expect(reactionCloses(game.reaction!)).toBe(NOW + 95000)
    game = timeout(game, NOW + 95000)
    expect(game.reaction).toMatchObject({ phase: 'countdown' })
  })

  it('pekar aldrig ut vem som saknar foto', () => {
    const game = submitted(timeout(started(), NOW + 10000), ['a'])
    for (const player of [undefined, 'b']) {
      expect(Object.keys(view(game, player, NOW + 20000).reaction!).sort()).toEqual(player ? ['me', 'phrase', 'remaining', 'stage'] : ['phrase', 'remaining', 'stage'])
    }
  })

  it('är tyst, går inte att pausa och går inte att gå förbi medan den pågår', () => {
    const game = timeout(started(), NOW + 10000)
    expect(narration(game, NOW + 11000)).toBeUndefined()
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

// Röstning efter visningen (#530). Varje fras: visning, sedan röstfas (om två eller fler har foto), och fotona raderas.
const T = (start: number) => start + 40000 // slutet av fönstret för en fras som startade vid `start`
const toShowing = (game: Game, start: number, ids: string[]) => timeout(submitted(timeout(game, start), ids), T(start))
const toVoting = (game: Game, start: number, ids: string[]) => timeout(toShowing(game, start, ids), T(start) + ids.length * 2000 + 1000)
const vote = (game: Game, player: string, seat: number, now: number, online = players) => run(game, { type: 'reactionvote', player, seat }, now, online)

describe('röstning', () => {
  it('avvisar en röst på sig själv, och en röst för någon utan foto, och bara en röst per person', () => {
    const voting = toVoting(started(), NOW + 10000, ['a', 'b'])
    expect(voting.reaction).toMatchObject({ phase: 'voting' })
    const now = NOW + 60000
    expect(vote(voting, 'a', 1, now)).toBeUndefined()
    expect(vote(voting, 'c', 3, now)).toBeUndefined()
    const once = vote(voting, 'a', 2, now)!
    expect(vote(once, 'a', 2, now)).toBeUndefined()
    expect(vote(once, 'a', 1, now)).toBeUndefined()
  })

  it('kan röstas på av alla, även den som saknar foto', () => {
    const voting = toVoting(started(), NOW + 10000, ['a', 'b'])
    expect(vote(voting, 'c', 1, NOW + 60000)).toBeDefined()
  })

  it('visar röstlistan utan foton, utan den egna spelaren, och utan ställningen', () => {
    const voting = toVoting(started(), NOW + 10000, ['a', 'b'])
    const mine = view(voting, 'a', NOW + 60000).reaction!
    expect(mine).toMatchObject({ stage: 'voting', me: { voted: false, candidates: [2] } })
    expect(Object.keys(view(voting, undefined, NOW + 60000).reaction!).sort()).toEqual(['phrase', 'remaining', 'stage'])
    expect(JSON.stringify(view(voting, 'c', NOW + 60000))).not.toMatch(/votes|scores/)
  })

  it('slutar när alla anslutna har röstat, och går då vidare till nästa fras', () => {
    const voting = toVoting(started(), NOW + 10000, ['a', 'b'])
    const now = NOW + 60000
    const one = vote(voting, 'a', 2, now, ['a', 'b'])!
    const two = vote(one, 'b', 1, now, ['a', 'b'])!
    expect(two.reaction).toMatchObject({ phase: 'countdown', submitted: [], votes: {} })
    expect(two.reaction!.queue).toHaveLength(1)
  })

  it('slutar efter 40 sekunder även om någon inte har röstat', () => {
    const voting = toVoting(started(), NOW + 10000, ['a', 'b'])
    const opened = NOW + 55000
    expect(timeout(voting, opened + 39999)).toBeUndefined()
    expect(timeout(voting, opened + 40000)!.reaction).toMatchObject({ phase: 'countdown' })
  })

  it('hoppar över röstningen när högst en spelare har ett foto', () => {
    const none = timeout(toShowing(started(), NOW + 10000, []), NOW + 50000)!
    expect(none.reaction).toMatchObject({ phase: 'countdown' })
    const one = timeout(toShowing(started(), NOW + 10000, ['a']), NOW + 53000)!
    expect(one.reaction).toMatchObject({ phase: 'countdown', submitted: [] })
  })

  it('raderar fotona så fort frasens röstning är klar, inte först efter den sista frasen', () => {
    const voting = toVoting(started(), NOW + 10000, ['a', 'b'])
    const vault = newVault()
    vault.set('a', 'data:image/jpeg;base64,/9j/4AAQSkZJRg==')
    const after = vote(vote(voting, 'a', 2, NOW + 60000, ['a', 'b'])!, 'b', 1, NOW + 60000, ['a', 'b'])!
    expect(after.reaction!.finished).toBe(false)
    pruneVault(after, vault)
    expect(vault.size).toBe(0)
  })
})

describe('tre fraser och potten', () => {
  it('flest röster efter tre fraser ger första plats, och potten delas efter placering en gång', () => {
    let game = started()
    let start = NOW + 10000
    // Platserna: a är 1, b är 2, c är 3. Omgång 1: a får två röster, b en, c ingen. Omgång 2 och 3: en röst var.
    const rounds: Record<string, number>[] = [
      { b: 1, c: 1, a: 2 },
      { b: 1, c: 2, a: 3 },
      { c: 1, b: 3, a: 2 }
    ]
    rounds.forEach((ballots, index) => {
      game = toVoting(game, start, ['a', 'b', 'c'])
      const now = T(start) + 3 * 2000 + 1000 + 1000
      for (const [voter, seat] of Object.entries(ballots)) {
        game = vote(game, voter, seat, now)!
      }
      if (index < 2) {
        expect(game.reaction).toMatchObject({ phase: 'countdown' })
        start = now + 10000
      }
    })
    expect(game.reaction).toMatchObject({ finished: true, scores: { a: 4, b: 3, c: 2 } })
    expect(game.coins).toEqual({ a: 75, b: 45, c: 30 })
  })
})
