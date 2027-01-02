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
    expect(view(game, undefined, NOW).reaction).toEqual({ stage: 'countdown', phrase: game.reaction!.phrase, clip: `reaktion-${PHRASES.indexOf(game.reaction!.phrase) + 1}`, remaining: 10000, round: 1, rounds: 6 })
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

    // Två foton: efter visningen följer röstningen (#530), i högst 40 sekunder, och sedan nästa fras.
    game = timeout(game, NOW + 55000)
    expect(view(game, undefined, NOW + 55000).reaction).toMatchObject({ stage: 'voting', remaining: 40000 })
    expect(reactionCloses(game.reaction!)).toBe(NOW + 95000)
    game = timeout(game, NOW + 95000)
    expect(view(game, undefined, NOW + 95000).reaction).toMatchObject({ stage: 'countdown', round: 2 })
  })

  // Ägaren 2027-01-02 (#1408): är alla klara går spelet vidare, utan att vänta ut tiden.
  it('visar bilderna så fort alla anslutna har skickat', () => {
    const open = timeout(started(), NOW + 10000)
    expect(run(submitted(open, ['a', 'b']), { type: 'sync' }, NOW + 15000)!.reaction!.phase).toBe('photos')
    const game = run(submitted(open, ['a', 'b', 'c']), { type: 'sync' }, NOW + 15000)!
    expect(view(game, undefined, NOW + 15000).reaction).toMatchObject({ stage: 'showing' })
    // Tre foton, 2 sekunder var, och en sekund för att hinna hämta dem. Räknat från att den sista skickade.
    expect(reactionCloses(game.reaction!)).toBe(NOW + 22000)
    expect(timeout(game, NOW + 22000).reaction).toMatchObject({ phase: 'voting', voteStart: NOW + 22000 })
  })

  it('väntar varken på den som kopplar från eller lämnar innan bilden är skickad', () => {
    const open = submitted(timeout(started(), NOW + 10000), ['a', 'b'])
    expect(run(open, { type: 'sync' }, NOW + 15000, ['a', 'b'])!.reaction!.phase).toBe('showing')
    expect(run(open, { type: 'leave', player: 'c' }, NOW + 15000, ['a', 'b'])!.reaction!.phase).toBe('showing')
    // Är ingen ansluten går tiden som vanligt.
    expect(run(open, { type: 'sync' }, NOW + 15000, [])!.reaction!.phase).toBe('photos')
  })

  it('pekar aldrig ut vem som saknar foto', () => {
    const game = submitted(timeout(started(), NOW + 10000), ['a'])
    for (const player of [undefined, 'b']) {
      expect(Object.keys(view(game, player, NOW + 20000).reaction!).sort()).toEqual(player ? ['clip', 'me', 'phrase', 'remaining', 'round', 'rounds', 'stage'] : ['clip', 'phrase', 'remaining', 'round', 'rounds', 'stage'])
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

// Röstningen (#530). Varje fras: visning, röstning (om minst två har en bild), och sedan raderas fotona.
const showing = (game: Game, ids: string[]) => {
  const start = game.reaction!.start
  return timeout(submitted(timeout(game, start), ids), start + 40000)
}
const shut = (game: Game) => timeout(game, reactionCloses(game.reaction!))
const voting = (game: Game, ids: string[]) => shut(showing(game, ids))
const vote = (game: Game, player: string, seat: number, online = players) =>
  run(game, { type: 'reactionvote', player, seat }, game.reaction!.voteStart! + 1000, online)

describe('röstning', () => {
  it('avvisar en röst på sig själv, en röst på någon utan bild och en andra röst', () => {
    const open = voting(started(), ['a', 'b'])
    expect(open.reaction!.phase).toBe('voting')
    expect(vote(open, 'a', 1)).toBeUndefined()
    expect(vote(open, 'a', 3)).toBeUndefined()
    expect(vote(open, 'a', 99)).toBeUndefined()
    const once = vote(open, 'a', 2)!
    expect(vote(once, 'a', 2)).toBeUndefined()
  })

  it('tar emot röster även från den som saknar bild, men inte före röstningen', () => {
    expect(vote(voting(started(), ['a', 'b']), 'c', 1)).toBeDefined()
    const before = showing(started(), ['a', 'b'])
    expect(run(before, { type: 'reactionvote', player: 'c', seat: 1 }, NOW + 50000)).toBeUndefined()
  })

  it('visar röstlistan utan den egna spelaren och aldrig vem som röstat på vem', () => {
    const open = vote(voting(started(), ['a', 'b']), 'c', 1)!
    const now = open.reaction!.voteStart!
    expect(view(open, 'a', now).reaction!.me).toEqual({ sent: true, voted: false, candidates: [2] })
    expect(view(open, 'c', now).reaction!.me).toEqual({ sent: false, voted: true, candidates: [1, 2] })
    expect(Object.keys(view(open, undefined, now).reaction!).sort()).toEqual(['clip', 'phrase', 'remaining', 'round', 'rounds', 'stage'])
    expect(JSON.stringify(view(open, 'c', now).reaction)).not.toMatch(/votes|scores/)
  })

  it('slutar när alla anslutna har röstat', () => {
    const open = voting(started(), ['a', 'b'])
    const after = vote(vote(open, 'a', 2, ['a', 'b'])!, 'b', 1, ['a', 'b'])!
    expect(after.reaction).toMatchObject({ phase: 'countdown', submitted: [], votes: {} })
  })

  it('väntar inte på en mobil som kopplar från', () => {
    const open = vote(vote(voting(started(), ['a', 'b']), 'a', 2)!, 'b', 1)!
    const after = run(open, { type: 'sync' }, open.reaction!.voteStart! + 2000, ['a', 'b'])!
    expect(after.reaction!.phase).toBe('countdown')
  })

  it('hoppas över när högst en har en bild', () => {
    for (const ids of [[], ['a']]) {
      const next = shut(showing(started(), ids))
      expect(next.reaction).toMatchObject({ phase: 'countdown', submitted: [] })
    }
  })

  it('raderar fotona så fort frasens röstning är klar', () => {
    const vault = newVault()
    vault.set('a', 'data:image/jpeg;base64,/9j/4AAQSkZJRg==')
    pruneVault(voting(started(), ['a', 'b']), vault)
    expect(vault.size).toBe(1)
    pruneVault(shut(voting(started(), ['a', 'b'])), vault)
    expect(vault.size).toBe(0)
  })
})

describe('sex fraser och potten', () => {
  // Platserna: a är 1, b är 2, c är 3. a får två röster och b en i varje fras.
  const round = (game: Game) => {
    let open = voting(game, ['a', 'b', 'c'])
    for (const [voter, seat] of [['a', 2], ['b', 1], ['c', 1]] as const) open = vote(open, voter, seat)!
    return open
  }

  it('spelar sex olika fraser med sex olika väntade reaktioner och ger poäng efter rösterna en gång (#1241)', () => {
    let game = started()
    const seen: string[] = []
    for (let nr = 1; nr <= 6; nr++) {
      expect(game.reaction).toMatchObject({ finished: false, phase: 'countdown' })
      seen.push(game.reaction!.phrase)
      expect(game.coins ?? {}).toEqual({})
      game = round(game)
    }
    expect(new Set(seen).size).toBe(6)
    expect(game.coins).toEqual({ a: 80, b: 50, c: 20 })
    expect(game.summary).toBe('outcome')
    expect(view(game, undefined, NOW).reaction).toMatchObject({ stage: 'done', results: [
      { seat: 1, votes: 12, place: 1, amount: 80 }, { seat: 2, votes: 6, place: 2, amount: 50 }, { seat: 3, votes: 0, place: 3, amount: 20 }
    ] })
  })

  it('ger inget till den som aldrig var med på bild', () => {
    let game = started()
    for (let nr = 1; nr <= 6; nr++) game = shut(showing(game, ['a']))
    expect(game.coins).toEqual({ a: 20 })
  })

  it('delar inte ut något när TV:n hoppar över', () => {
    const game = run(round(started()), { type: 'host', action: 'skip' }, NOW + 200000)!
    expect(game.reaction!.finished).toBe(true)
    expect(game.coins ?? {}).toEqual({})
  })
})
