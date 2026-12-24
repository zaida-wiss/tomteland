// Säker på det? Muntligt (#534): reglerna för en utmaning. Spelet bestämmer paret, och klockan styrs av servern.
// Reglerna står i docs/specs/minispel/ska-vi-sla-vad.md. Vuxen- och barnversionen väljs av spelarens profil (#544).

export const REWARD = 50
/** Sånger har ingen klocka. Efter två minuter utan Stopp är utmaningen inte klarad. */
export const SONG_LIMIT = 120000

export type Version = 'adult' | 'child'
export type Challenge = {
  text: string
  /** Null för sånger, som saknar klocka. */
  seconds: number | null
  /** Ska man göra något hela tiden: klarad när tiden tar slut, och knappen är Jag missade i stället för Stopp. */
  hold: boolean
}
export type Pair = Record<Version, Challenge>

export type Attempt = {
  version: Version
  seconds: number | null
  hold: boolean
  startedAt: number
  /** Satt när utmaningen är avgjord. Då betalas ingenting mer ut. */
  cleared?: boolean
  reward?: number
}

export type Event = { type: 'stop' | 'timeout' | 'missed', now: number }

/** Drar ett par som inte har kommit förut. Undefined när alla par har använts. */
export function drawPair(pairs: Pair[], used: number[], random: () => number): number | undefined {
  const free = pairs.map((_, index) => index).filter(index => !used.includes(index))
  if (free.length === 0) return undefined
  return free[Math.min(free.length - 1, Math.floor(random() * free.length))]
}

/** Avgör utmaningen en gång. Dubbeltryck och andra händelser efter avgörandet ger undefined. */
export function settle(attempt: Attempt, event: Event): Attempt | undefined {
  if (attempt.cleared !== undefined) return undefined
  const elapsed = event.now - attempt.startedAt
  const limit = attempt.seconds === null ? SONG_LIMIT : attempt.seconds * 1000
  const cleared = event.type === 'stop' ? elapsed < limit
    : event.type === 'timeout' ? attempt.hold && elapsed >= limit
      : false
  return { ...attempt, cleared, reward: cleared ? REWARD : 0 }
}
