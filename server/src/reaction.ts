// Reaktionsfoto (#529): regler för ett foto per spelare under en fras. Reglerna står i
// docs/specs/minispel/reaktionsfoto.md. Fotona ligger i en Vault i serverns minne, aldrig i Game.
// Game får bara Reaction, som vet vilka som har skickat. Tiden kommer från anroparen (context.now).

export const COUNTDOWN = 10000
export const WINDOW = 40000
/** Längsta tillåtna data-URL, i tecken. Förminskningen görs i webbläsaren. */
export const MAX_PHOTO_LENGTH = 300000

const PHOTO = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/

export type Reaction = {
  phrase: string
  players: string[]
  start: number
  submitted: string[]
  finished: boolean
}

export type Vault = Map<string, string>
export const newVault = (): Vault => new Map()

export function startReaction(players: string[], phrase: string, now: number): Reaction {
  return { phrase, players, start: now + COUNTDOWN, submitted: [], finished: false }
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
