// Reaktionsfoto (#529): regler för ett foto per spelare under en fras. Reglerna står i
// docs/specs/minispel/reaktionsfoto.md. Fotona ligger i en Vault i serverns minne, aldrig i Game.
// Game får bara Reaction, som vet vilka som har skickat. Tiden kommer från anroparen (context.now).
import { randomInt } from 'node:crypto'
import type { GameView } from '@tomteland/shared'
import type { Game, RoundContext } from './engine.js'
import { PHRASES, reactionClip } from './reactionPhrases.js'

export const COUNTDOWN = 10000
export const WINDOW = 40000
/** Så länge visar TV:n varje foto. */
export const SHOW = 2000
/** Extra tid för att TV:n ska hinna hämta fotona innan de raderas. */
const FETCH_MARGIN = 1000
/** Längsta tillåtna data-URL, i tecken. Förminskningen görs i webbläsaren. */
export const MAX_PHOTO_LENGTH = 300000

const PHOTO = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/

export type Reaction = {
  phrase: string
  players: string[]
  start: number
  submitted: string[]
  finished: boolean
  /** Det senast utskickade skedet. Servern byter det när tiden går ut. */
  phase: 'countdown' | 'photos' | 'showing'
}

export type Vault = Map<string, string>
export const newVault = (): Vault => new Map()

export function startReaction(players: string[], phrase: string, now: number): Reaction {
  return { phrase, players, start: now + COUNTDOWN, submitted: [], finished: false, phase: 'countdown' }
}

export function reactionStage(reaction: Reaction, now: number): 'countdown' | 'photos' | 'showing' | 'done' {
  if (reaction.finished) return 'done'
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

export function startReactionGame(game: Game, context: RoundContext, draw: (size: number) => number = randomInt): Game | undefined {
  const players = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  if (!game.phase.startsWith('round-') || players.length < 2) return
  const reaction = startReaction(players, PHRASES[draw(PHRASES.length)]!, context.now)
  return { ...game, ready: undefined, overrides: undefined, wait: undefined, reaction }
}

/** När servern själv ska agera: då fotona får tas, då de ska visas och då alla har visats. */
export function reactionCloses(reaction: Reaction): number {
  if (reaction.finished) return Infinity
  const { phase, start, submitted } = reaction
  if (phase === 'countdown') return start
  if (phase === 'photos') return start + WINDOW
  return start + WINDOW + (submitted.length ? submitted.length * SHOW + FETCH_MARGIN : 0)
}

export function timeoutReaction(game: Game, context: RoundContext): Game | undefined {
  const reaction = game.reaction!
  if (reactionCloses(reaction) > context.now) return
  if (reaction.phase === 'showing') return { ...game, reaction: { ...reaction, finished: true } }
  return { ...game, reaction: { ...reaction, phase: reaction.phase === 'countdown' ? 'photos' : 'showing' } }
}

/** Tar bort den som har lämnat spelet, tillsammans med beskedet att ett foto skickades. */
export function syncReaction(game: Game): Game {
  const { reaction } = game
  if (!reaction || reaction.finished || !reaction.players.some(p => game.left.includes(p))) return game
  const stays = (p: string) => !game.left.includes(p)
  return { ...game, reaction: { ...reaction, players: reaction.players.filter(stays), submitted: reaction.submitted.filter(stays) } }
}

/** Fotona får bara finnas så länge frasen pågår och spelaren är kvar. */
export function pruneVault(game: Game | undefined, vault: Vault) {
  const reaction = game?.reaction
  for (const player of vault.keys()) {
    if (!reaction || reaction.finished || !reaction.submitted.includes(player)) vault.delete(player)
  }
}

/** Aldrig vem som har skickat: bara den egna spelaren får veta det om sig själv. */
export function reactionView(reaction: Reaction, player: string | undefined, now: number): NonNullable<GameView['reaction']> {
  const stage = reaction.finished ? 'done' : reaction.phase
  const until = stage === 'countdown' ? reaction.start : stage === 'photos' ? reaction.start + WINDOW : undefined
  return {
    stage, phrase: reaction.phrase, clip: reactionClip(reaction.phrase),
    ...until !== undefined && { remaining: Math.max(0, until - now) },
    ...player !== undefined && reaction.players.includes(player) && { me: { sent: reaction.submitted.includes(player) } }
  }
}
