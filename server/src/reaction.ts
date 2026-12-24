// Reaktionsfoto (#529, #530): regler för tre fraser med ett foto per spelare, en röstfas efter visningen och utdelning.
// Reglerna står i docs/specs/minispel/reaktionsfoto.md. Fotona ligger i en Vault i serverns minne, aldrig i Game.
// Game får bara Reaction, som vet vilka som har skickat och vilka röster som getts. Tiden kommer från anroparen (context.now).
import { randomInt } from 'node:crypto'
import type { GameView } from '@tomteland/shared'
import type { Game, RoundContext } from './engine.js'
import { POT_PER_PLAYER, prizes } from './pot.js'
import { PHRASES, REACTION_OF } from './reactionPhrases.js'

export const COUNTDOWN = 10000
export const WINDOW = 40000
/** Så länge visar TV:n varje foto. */
export const SHOW = 2000
/** Extra tid för att TV:n ska hinna hämta fotona innan de raderas. */
const FETCH_MARGIN = 1000
/** Röstfasen slutar när alla anslutna har röstat, eller efter 40 sekunder (beslut 2026-12-24). */
export const VOTE_WINDOW = 40000
/** Antal fraser i ett spel. */
export const ROUNDS = 3
/** Längsta tillåtna data-URL, i tecken. Förminskningen görs i webbläsaren. */
export const MAX_PHOTO_LENGTH = 300000

const PHOTO = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/

export type Placement = { player: string, votes: number, place: number, amount: number }

export type Reaction = {
  phrase: string
  /** Frasorna som återstår efter den här. */
  queue: string[]
  players: string[]
  start: number
  submitted: string[]
  finished: boolean
  /** Det senast utskickade skedet. Servern byter det när tiden går ut. */
  phase: 'countdown' | 'photos' | 'showing' | 'voting'
  /** När röstfasen öppnade. */
  voteStart?: number
  /** Varje röstare: de som har foto, i en egen blandad ordning. */
  orders?: Record<string, string[]>
  /** Röstare → den som röstades på, för den här frasen. */
  votes: Record<string, string>
  /** Röster per spelare, summerade över de frasor som är klara. */
  scores: Record<string, number>
  /** Placeringar och tomtepengar, när spelet är slut. */
  results?: Placement[]
}

export type Vault = Map<string, string>
export const newVault = (): Vault => new Map()

export function startReaction(players: string[], phrase: string, now: number, queue: string[] = [], scores: Record<string, number> = {}): Reaction {
  return { phrase, queue, players, start: now + COUNTDOWN, submitted: [], finished: false, phase: 'countdown', votes: {}, scores }
}

export function reactionStage(reaction: Reaction, now: number): 'countdown' | 'photos' | 'showing' | 'voting' | 'done' {
  if (reaction.finished) return 'done'
  if (reaction.phase === 'voting') return 'voting'
  if (now < reaction.start) return 'countdown'
  return now < reaction.start + WINDOW ? 'photos' : 'showing'
}

export function acceptPhoto(reaction: Reaction, vault: Vault, player: string, photo: string, now: number): Reaction | undefined {
  if (reactionStage(reaction, now) !== 'photos') return
  if (!reaction.players.includes(player) || reaction.submitted.includes(player)) return
  if (photo.length > MAX_PHOTO_LENGTH || !PHOTO.test(photo)) return
  vault.set(player, photo)
  return { ...reaction, submitted: [...reaction.submitted, player] }
}

export function fetchPhotos(reaction: Reaction, vault: Vault, viewer: { tv: boolean }, now: number): { player: string, photo: string }[] {
  if (!viewer.tv || reaction.finished || now < reaction.start) return []
  return reaction.submitted.flatMap(player => {
    const photo = vault.get(player)
    return photo ? [{ player, photo }] : []
  })
}

/** Frasen är klar: fotona tas bort ur minnet direkt. */
export function finishReaction(reaction: Reaction, vault: Vault): Reaction {
  vault.clear()
  return { ...reaction, finished: true }
}

/** Tre fraser i samma spel, och olika väntade reaktioner mellan dem. */
export function drawPhrases(draw: (size: number) => number = randomInt): string[] {
  const picked: number[] = []
  while (picked.length < ROUNDS) {
    const choices = PHRASES.map((_, index) => index).filter(index => !picked.some(other => REACTION_OF[other] === REACTION_OF[index]))
    picked.push(choices[draw(choices.length)]!)
  }
  return picked.map(index => PHRASES[index]!)
}

export const reactionActive = (game: Game) => !!game.reaction && !game.reaction.finished

export function startReactionGame(game: Game, context: RoundContext, draw: (size: number) => number = randomInt): Game | undefined {
  const players = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  if (!game.phase.startsWith('round-') || players.length < 2) return
  const [phrase, ...queue] = drawPhrases(draw)
  const reaction = startReaction(players, phrase!, context.now, queue)
  return { ...game, ready: undefined, overrides: undefined, wait: undefined, reaction }
}

/** När servern själv ska agera: då fotona får tas, då de ska visas, då röstningen slutar och då alla har visats. */
export function reactionCloses(reaction: Reaction): number {
  if (reaction.finished) return Infinity
  const { phase, start, submitted } = reaction
  if (phase === 'countdown') return start
  if (phase === 'photos') return start + WINDOW
  if (phase === 'voting') return (reaction.voteStart ?? start) + VOTE_WINDOW
  return start + WINDOW + (submitted.length ? submitted.length * SHOW + FETCH_MARGIN : 0)
}

export function timeoutReaction(game: Game, context: RoundContext): Game | undefined {
  const reaction = game.reaction!
  if (reactionCloses(reaction) > context.now) return
  if (reaction.phase === 'voting') return closeVoting(game, context.now)
  if (reaction.phase === 'showing') return afterShowing(game, context.now)
  return { ...game, reaction: { ...reaction, phase: reaction.phase === 'countdown' ? 'photos' : 'showing' } }
}

/** Efter visningen: röstas bara om minst två har foto. Annars går spelet vidare direkt. */
function afterShowing(game: Game, now: number): Game {
  const reaction = game.reaction!
  if (reaction.submitted.length < 2) return nextPhrase(game, now)
  const orders = Object.fromEntries(reaction.players.map(player => [player, voteOrder(reaction.submitted, player)]))
  return { ...game, reaction: { ...reaction, phase: 'voting', voteStart: now, orders } }
}

/** Röstningen är klar: rösterna läggs till de tidigare, och fotona är borta när nästa fras börjar. */
function closeVoting(game: Game, now: number): Game {
  const reaction = game.reaction!
  const scores = { ...reaction.scores }
  for (const [voter, candidate] of Object.entries(reaction.votes)) {
    if (reaction.players.includes(voter) && reaction.submitted.includes(candidate)) scores[candidate] = (scores[candidate] ?? 0) + 1
  }
  return nextPhrase({ ...game, reaction: { ...reaction, scores } }, now)
}

function nextPhrase(game: Game, now: number): Game {
  const reaction = game.reaction!
  const [phrase, ...queue] = reaction.queue
  if (phrase !== undefined) return { ...game, reaction: startReaction(reaction.players, phrase, now, queue, reaction.scores) }
  const results = placements(reaction.players, reaction.scores)
  const coins = { ...game.coins }
  for (const { player, amount } of results) if (amount > 0) coins[player] = (coins[player] ?? 0) + amount
  return { ...game, coins, reaction: { ...reaction, finished: true, results } }
}

/** Placeringar efter röster. Lika röster delar sina platsers tomtepengar, och det som blir över går till den första av dem. */
export function placements(players: string[], scores: Record<string, number>): Placement[] {
  const ranked = [...players].sort((a, b) => (scores[b] ?? 0) - (scores[a] ?? 0))
  const prize = prizes(POT_PER_PLAYER * ranked.length, ranked.length)
  const votesOf = (player: string) => scores[player] ?? 0
  return ranked.map(player => {
    const from = ranked.findIndex(other => votesOf(other) === votesOf(player))
    const tied = ranked.filter(other => votesOf(other) === votesOf(player)).length
    const sum = prize.slice(from, from + tied).reduce((total, value) => total + value, 0)
    return { player, votes: votesOf(player), place: from + 1, amount: Math.floor(sum / tied) + (ranked[from] === player ? sum % tied : 0) }
  })
}

/** Röstlistan för en spelare: alla med foto utom den själv, i en slumpad ordning som bara den spelaren ser. */
export function voteOrder(candidates: string[], voter: string, draw: (size: number) => number = randomInt): string[] {
  const order = candidates.filter(player => player !== voter)
  for (let i = order.length - 1; i > 0; i--) {
    const j = draw(i + 1);
    [order[i], order[j]] = [order[j]!, order[i]!]
  }
  return order
}

/** En röst på en spelare med foto, en gång per person och fras. Avvisas för sig själv. */
export function castVote(game: Game, player: string, seat: number, context: RoundContext): Game | undefined {
  const reaction = game.reaction
  if (!reaction || reactionStage(reaction, context.now) !== 'voting') return
  const candidate = game.players[seat - 1]
  if (!reaction.players.includes(player) || reaction.votes[player] !== undefined) return
  if (candidate === undefined || candidate === player || !reaction.submitted.includes(candidate) || game.left.includes(candidate)) return
  return syncReaction({ ...game, reaction: { ...reaction, votes: { ...reaction.votes, [player]: candidate } } }, context)
}

/** Tar bort den som har lämnat spelet, tillsammans med beskedet att ett foto skickades. Stänger röstningen när alla anslutna har röstat. */
export function syncReaction(game: Game, context?: RoundContext): Game {
  const { reaction } = game
  if (!reaction || reaction.finished) return game
  let next = game
  if (reaction.players.some(p => game.left.includes(p))) {
    const stays = (p: string) => !game.left.includes(p)
    next = { ...game, reaction: { ...reaction, players: reaction.players.filter(stays), submitted: reaction.submitted.filter(stays) } }
  }
  const current = next.reaction!
  if (context && reactionStage(current, context.now) === 'voting') {
    const voters = current.players.filter(p => context.online.includes(p))
    if (voters.every(p => current.votes[p] !== undefined)) return closeVoting(next, context.now)
  }
  return next
}

/** Fotona får bara finnas så länge frasen pågår och spelaren är kvar. */
export function pruneVault(game: Game | undefined, vault: Vault) {
  const reaction = game?.reaction
  for (const player of vault.keys()) {
    if (!reaction || reaction.finished || !reaction.submitted.includes(player)) vault.delete(player)
  }
}

/** Aldrig vem som har skickat eller röstat: bara den egna spelaren får veta det om sig själv. Röstlistan är bara för den som röstar. */
export function reactionView(reaction: Reaction, player: string | undefined, now: number, players: string[]): NonNullable<GameView['reaction']> {
  const stage = reaction.finished ? 'done' : reaction.phase
  const until = stage === 'countdown' ? reaction.start
    : stage === 'photos' ? reaction.start + WINDOW
    : stage === 'voting' ? (reaction.voteStart ?? reaction.start) + VOTE_WINDOW
    : undefined
  const seat = (p: string) => players.indexOf(p) + 1
  return {
    stage, phrase: reaction.phrase,
    ...until !== undefined && { remaining: Math.max(0, until - now) },
    ...player !== undefined && reaction.players.includes(player) && {
      me: {
        sent: reaction.submitted.includes(player),
        ...stage === 'voting' && {
          voted: reaction.votes[player] !== undefined,
          candidates: (reaction.orders?.[player] ?? []).filter(p => reaction.submitted.includes(p)).map(seat)
        }
      }
    }
  }
}
