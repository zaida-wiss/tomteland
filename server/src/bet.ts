// Säker på det? Muntligt (#534): reglerna för en utmaning. Spelet bestämmer paret, och klockan styrs av servern.
// Reglerna står i docs/specs/minispel/ska-vi-sla-vad.md. Vuxen- och barnversionen väljs av spelarens profil (#544).
import { randomInt } from 'node:crypto'
import type { GameView } from '@tomteland/shared'
import { ORAL_PAIRS } from './betChallenges.js'
import type { Game, RoundContext } from './engine.js'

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

/** Hur länge resultatet visas innan turen går vidare. */
const RESULT_TIME = 6000
/** Ett tryck så här tätt efter starten är ett dubbeltryck på Starta, inte Stopp. */
const DOUBLE_TAP = 1000

export type Bet = {
  /** De som inte har gjort sin utmaning än, i turordning. Den första är på tur. */
  queue: string[]
  /** De som har valt barn, sparat vid start så att versionen inte beror på vem som är ansluten. */
  children: string[]
  /** Paren som har visats. Inget kommer två gånger. */
  used: number[]
  pair: number
  stage: 'ready' | 'running' | 'result'
  attempt?: Attempt
  /** Till när resultatet visas. */
  until?: number
  /** Satt under paus. */
  frozenAt?: number
  finished: boolean
}

export const betActive = (game: Game) => !!game.bet && !game.bet.finished

const draw = (used: number[]) => drawPair(ORAL_PAIRS, used, () => randomInt(1_000_000) / 1_000_000)

// Ger den första i kön ett nytt par. Utan någon kvar, eller utan oanvända par, är spelet slut.
function turn(bet: Bet, queue: string[]): Bet {
  const rest = { queue, children: bet.children, used: bet.used, pair: bet.pair }
  const pair = queue.length ? draw(bet.used) : undefined
  return pair === undefined ? { ...rest, stage: 'result', finished: true }
    : { ...rest, pair, used: [...bet.used, pair], stage: 'ready', finished: false }
}

export function startBet(game: Game, context: RoundContext): Game | undefined {
  const queue = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  if (!game.phase.startsWith('round-') || queue.length < 2) return
  const children = queue.filter(p => context.child?.includes(p))
  const bet = turn({ queue, children, used: [], pair: 0, stage: 'ready', finished: false }, queue)
  return { ...game, ready: undefined, overrides: undefined, wait: undefined, bet }
}

const version = (bet: Bet): Version => bet.children.includes(bet.queue[0]!) ? 'child' : 'adult'
const limit = (attempt: Attempt) => attempt.seconds === null ? SONG_LIMIT : attempt.seconds * 1000

/** När servern själv ska agera: då tiden tar slut och då resultatet har visats. */
export function betCloses(bet: Bet): number {
  if (bet.finished) return Infinity
  if (bet.stage === 'running') return bet.attempt!.startedAt + limit(bet.attempt!)
  return bet.stage === 'result' ? bet.until! : Infinity
}

// Avgör utmaningen och betalar ut en gång.
function decide(game: Game, event: Event): Game | undefined {
  const bet = game.bet!
  const attempt = settle(bet.attempt!, event)
  if (!attempt) return
  const actor = bet.queue[0]!
  const coins = attempt.reward ? { ...game.coins, [actor]: (game.coins?.[actor] ?? 0) + attempt.reward } : game.coins
  return { ...game, coins, bet: { ...bet, stage: 'result', attempt, until: event.now + RESULT_TIME } }
}

/** Mobilens tryck: Starta klockan, Stopp eller Jag missade. Bara den som är på tur. */
export function betTap(game: Game, player: string, tap: 'begin' | 'stop' | 'missed', context: RoundContext): Game | undefined {
  const { bet } = game
  if (!bet || bet.finished || game.paused || bet.queue[0] !== player) return
  if (tap === 'begin') {
    if (bet.stage !== 'ready') return
    const { seconds, hold } = ORAL_PAIRS[bet.pair]![version(bet)]
    return { ...game, bet: { ...bet, stage: 'running', attempt: { version: version(bet), seconds, hold, startedAt: context.now } } }
  }
  const attempt = bet.attempt
  if (bet.stage !== 'running' || !attempt || context.now - attempt.startedAt < DOUBLE_TAP) return
  if (attempt.hold !== (tap === 'missed')) return
  return decide(game, { type: tap, now: context.now })
}

export function timeoutBet(game: Game, context: RoundContext): Game | undefined {
  const bet = game.bet!
  if (game.paused || betCloses(bet) > context.now) return
  if (bet.stage === 'running') return decide(game, { type: 'timeout', now: context.now })
  // Den som inte är ansluten väntar till sist, så att ingen blir stående på en tur.
  const rest = bet.queue.slice(1)
  const online = (player: string) => context.online.includes(player)
  return { ...game, bet: turn(bet, [...rest.filter(online), ...rest.filter(p => !online(p))]) }
}

/** Spelledaren byter till ett nytt par innan klockan har startat. */
export function swapPair(game: Game): Game | undefined {
  const { bet } = game
  if (!bet || bet.finished || bet.stage !== 'ready') return
  const pair = draw(bet.used)
  return pair === undefined ? undefined : { ...game, bet: { ...bet, pair, used: [...bet.used, pair] } }
}

/** Tar bort den som har lämnat och fryser tiden under paus. */
export function syncBet(game: Game, context?: RoundContext): Game {
  const { bet } = game
  if (!bet || bet.finished) return game
  const queue = bet.queue.filter(p => !game.left.includes(p))
  if (queue[0] !== bet.queue[0]) return { ...game, bet: turn(bet, queue) }
  // Någon annan i kön kan ha lämnat samtidigt som pausen upphörde, så frysningen hanteras även då.
  const current = queue.length === bet.queue.length ? game : { ...game, bet: { ...bet, queue } }
  if (!context) return current
  if (game.paused) return bet.frozenAt === undefined ? { ...current, bet: { ...current.bet!, frozenAt: context.now } } : current
  if (bet.frozenAt === undefined) return current
  const paused = context.now - bet.frozenAt
  const attempt = bet.attempt && { ...bet.attempt, startedAt: bet.attempt.startedAt + paused }
  const until = bet.until === undefined ? undefined : bet.until + paused
  return { ...current, bet: { ...current.bet!, ...attempt && { attempt }, ...until !== undefined && { until }, frozenAt: undefined } }
}

/** Utmaningen syns på TV:n och på den egna mobilen, i en enda version. */
export function betView(game: Game, bet: Bet, player: string | undefined, now: number): NonNullable<GameView['bet']> {
  if (bet.finished) return { stage: 'done' }
  const actor = bet.queue[0]!
  const mine = player === actor
  const { text, seconds, hold } = ORAL_PAIRS[bet.pair]![version(bet)]
  const attempt = bet.attempt
  return {
    stage: bet.stage,
    actor: game.players.indexOf(actor) + 1,
    ...(player === undefined || mine) && { challenge: { text, seconds, hold } },
    ...bet.stage === 'running' && seconds !== null && { remaining: Math.max(0, attempt!.startedAt + seconds * 1000 - (bet.frozenAt ?? now)) },
    ...bet.stage === 'result' && { cleared: !!attempt!.cleared, reward: attempt!.reward ?? 0 },
    ...player !== undefined && { mine }
  }
}
