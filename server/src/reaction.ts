// Reaktionsfoto (#529, #530): sex fraser med ett foto per spelare, en röstning efter visningen och poäng efter rösterna när allt är klart.
// Reglerna står i docs/specs/minispel/reaktionsfoto.md. Fotona ligger i en Vault i serverns minne, aldrig i Game.
// Game får bara Reaction, som vet vilka som har skickat och vilka röster som getts. Tiden kommer från anroparen (context.now).
import { randomInt } from 'node:crypto'
import type { GameView } from '@tomteland/shared'
import type { Game, RoundContext } from './engine.js'
import { votePoints } from './timePoints.js'
import { PHRASES, reactionClip, reactionType } from './reactionPhrases.js'

export const COUNTDOWN = 10000
export const WINDOW = 40000
/** Så länge visar TV:n varje foto. */
export const SHOW = 2000
/** Extra tid för att TV:n ska hinna hämta fotona innan de raderas. */
const FETCH_MARGIN = 1000
/** Röstningen slutar när alla anslutna har röstat, eller efter 40 sekunder (beslut 2026-12-24). */
export const VOTE_WINDOW = 40000
/** Antal fraser i ett spel: sex omgångar i alla minispel (#1011). */
export const ROUNDS = 6
/** Längsta tillåtna data-URL, i tecken. Förminskningen görs i webbläsaren. */
export const MAX_PHOTO_LENGTH = 300000

const PHOTO = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/

export type Placement = { player: string, votes: number, place: number, amount: number }

export type Reaction = {
  phrase: string
  /** Fraserna som återstår efter den här. */
  queue: string[]
  players: string[]
  start: number
  submitted: string[]
  finished: boolean
  /** Det senast utskickade skedet. Servern byter det när tiden går ut. */
  phase: 'countdown' | 'photos' | 'showing' | 'voting'
  /** När bilderna började visas, om alla var klara före tidens slut (#1408). */
  showStart?: number
  /** När röstningen öppnade. */
  voteStart?: number
  /** Röstare → den som fick rösten, i den här frasen. */
  votes: Record<string, string>
  /** Röster per spelare i de fraser som är klara. */
  scores: Record<string, number>
  /** Alla som har haft en bild i någon fras. Bara de får poäng. */
  pictured: string[]
  /** Placeringar och tomtepengar, när spelet är slut. */
  results?: Placement[]
}

export type Vault = Map<string, string>
export const newVault = (): Vault => new Map()

export function startReaction(players: string[], phrase: string, now: number, queue: string[] = []): Reaction {
  return { phrase, queue, players, start: now + COUNTDOWN, submitted: [], finished: false, phase: 'countdown', votes: {}, scores: {}, pictured: [] }
}

export function reactionStage(reaction: Reaction, now: number): 'countdown' | 'photos' | 'showing' | 'voting' | 'done' {
  if (reaction.finished) return 'done'
  if (reaction.phase === 'voting' || reaction.phase === 'showing') return reaction.phase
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

export const reactionActive = (game: Game) => !!game.reaction && !game.reaction.finished

/** Fraserna för ett spel, alla med olika väntade reaktioner. */
export function drawPhrases(draw: (size: number) => number = randomInt): string[] {
  const picked: string[] = []
  while (picked.length < ROUNDS) {
    const used = picked.map(reactionType)
    const choices = PHRASES.filter(phrase => !used.includes(reactionType(phrase)))
    picked.push(choices[draw(choices.length)]!)
  }
  return picked
}

export function startReactionGame(game: Game, context: RoundContext, draw: (size: number) => number = randomInt): Game | undefined {
  const players = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  if (!game.phase.startsWith('round-') || players.length < 2) return
  const [phrase, ...queue] = drawPhrases(draw)
  const reaction = startReaction(players, phrase!, context.now, queue)
  return { ...game, ready: undefined, overrides: undefined, wait: undefined, reaction }
}

/** När servern själv ska agera: då fotona får tas, då de ska visas, då alla har visats och då röstningen slutar. */
export function reactionCloses(reaction: Reaction): number {
  if (reaction.finished) return Infinity
  const { phase, start, submitted } = reaction
  if (phase === 'countdown') return start
  if (phase === 'photos') return start + WINDOW
  if (phase === 'voting') return reaction.voteStart! + VOTE_WINDOW
  return (reaction.showStart ?? start + WINDOW) + (submitted.length ? submitted.length * SHOW + FETCH_MARGIN : 0)
}

export function timeoutReaction(game: Game, context: RoundContext): Game | undefined {
  const reaction = game.reaction!
  if (reactionCloses(reaction) > context.now) return
  if (reaction.phase === 'voting') return closeVoting(game, context.now)
  if (reaction.phase === 'showing') {
    // Det röstas bara om minst två har en bild.
    return reaction.submitted.length < 2 ? nextPhrase(game, context.now)
      : { ...game, reaction: { ...reaction, phase: 'voting', voteStart: context.now } }
  }
  return { ...game, reaction: { ...reaction, phase: reaction.phase === 'countdown' ? 'photos' : 'showing' } }
}

/** Rösterna läggs till de tidigare, och nästa fras börjar. */
function closeVoting(game: Game, now: number): Game {
  const reaction = game.reaction!
  const scores = { ...reaction.scores }
  for (const candidate of Object.values(reaction.votes)) scores[candidate] = (scores[candidate] ?? 0) + 1
  return nextPhrase({ ...game, reaction: { ...reaction, scores } }, now)
}

/** Nästa fras, eller efter den sista: poängen delas ut en gång. */
function nextPhrase(game: Game, now: number): Game {
  const reaction = game.reaction!
  const pictured = reaction.players.filter(p => reaction.pictured.includes(p) || reaction.submitted.includes(p))
  const [phrase, ...queue] = reaction.queue
  if (phrase !== undefined) {
    return { ...game, reaction: { ...startReaction(reaction.players, phrase, now, queue), scores: reaction.scores, pictured } }
  }
  const results = placements(pictured, reaction.scores)
  const coins = { ...game.coins }
  for (const { player, amount } of results) if (amount > 0) coins[player] = (coins[player] ?? 0) + amount
  return { ...game, coins, reaction: { ...reaction, pictured, finished: true, results } }
}

/** Placeringar efter röster, för dem som har haft en bild. Fler röster ger fler poäng (#1241). */
export function placements(players: string[], scores: Record<string, number>): Placement[] {
  const votes = (player: string) => scores[player] ?? 0
  const ranked = [...players].sort((a, b) => votes(b) - votes(a))
  return ranked.map(player => ({ player, votes: votes(player), place: ranked.findIndex(other => votes(other) === votes(player)) + 1,
    amount: votePoints(votes(player), votes(ranked[0]!)) }))
}

/** En röst per person och fras, på någon annan som har en bild. */
export function castVote(game: Game, player: string, seat: number, context: RoundContext): Game | undefined {
  const reaction = game.reaction
  if (!reaction || reactionStage(reaction, context.now) !== 'voting') return
  const candidate = game.players[seat - 1]
  if (!reaction.players.includes(player) || reaction.votes[player] !== undefined) return
  if (candidate === undefined || candidate === player || !reaction.submitted.includes(candidate)) return
  return { ...game, reaction: { ...reaction, votes: { ...reaction.votes, [player]: candidate } } }
}

/** Tar bort den som har lämnat spelet, och går vidare när alla anslutna är klara: först med bilden (#1408), sedan med rösten. */
export function syncReaction(game: Game, context?: RoundContext): Game {
  const { reaction } = game
  if (!reaction || reaction.finished) return game
  let next = game
  const stays = (p: string) => !game.left.includes(p)
  if (!reaction.players.every(stays)) {
    const votes = Object.fromEntries(Object.entries(reaction.votes).filter(([voter, candidate]) => stays(voter) && stays(candidate)))
    next = { ...game, reaction: { ...reaction, players: reaction.players.filter(stays), submitted: reaction.submitted.filter(stays), votes } }
  }
  const current = next.reaction!
  if (!context) return next
  if (current.phase === 'photos') {
    const here = current.players.filter(p => context.online.includes(p))
    return here.length && here.every(p => current.submitted.includes(p))
      ? { ...next, reaction: { ...current, phase: 'showing', showStart: context.now } } : next
  }
  if (current.phase !== 'voting') return next
  const waiting = current.players.filter(p => context.online.includes(p) && current.votes[p] === undefined && current.submitted.some(other => other !== p))
  const someone = current.players.some(p => context.online.includes(p))
  return someone && !waiting.length ? closeVoting(next, context.now) : next
}

/** Fotona får bara finnas så länge frasen pågår och spelaren är kvar. */
export function pruneVault(game: Game | undefined, vault: Vault) {
  const reaction = game?.reaction
  for (const player of vault.keys()) {
    if (!reaction || reaction.finished || !reaction.submitted.includes(player)) vault.delete(player)
  }
}

/** Aldrig vem som har skickat eller röstat: bara den egna spelaren får veta det om sig själv. */
export function reactionView(reaction: Reaction, player: string | undefined, now: number, players: string[]): NonNullable<GameView['reaction']> {
  const stage = reaction.finished ? 'done' : reaction.phase
  const until = stage === 'countdown' ? reaction.start : stage === 'photos' ? reaction.start + WINDOW
    : stage === 'voting' ? reaction.voteStart! + VOTE_WINDOW : undefined
  const seat = (p: string) => players.indexOf(p) + 1
  return {
    stage, phrase: reaction.phrase, clip: reactionClip(reaction.phrase), round: ROUNDS - reaction.queue.length, rounds: ROUNDS,
    ...until !== undefined && { remaining: Math.max(0, until - now) },
    ...stage === 'done' && reaction.results && { results: reaction.results.map(({ player: p, ...row }) => ({ seat: seat(p), ...row })) },
    ...player !== undefined && reaction.players.includes(player) && {
      me: {
        sent: reaction.submitted.includes(player),
        ...stage === 'voting' && {
          voted: reaction.votes[player] !== undefined,
          candidates: reaction.submitted.filter(p => p !== player).map(seat).sort((a, b) => a - b)
        }
      }
    }
  }
}
