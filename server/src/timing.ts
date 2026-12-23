import type { GameView } from '@tomteland/shared'
import type { Game, RoundContext } from './engine.js'

// Gissa tiden (#513): alla startar tillsammans och trycker på Stopp när de tror att två minuter har gått.
// Reglerna står i docs/specs/minispel/tvaminuterskanslan.md. Tiderna lämnar aldrig servern här.
export type Timing = {
  participants: string[]
  /** När klockan börjar gå, efter nedräkningen. */
  start: number
  running: boolean
  /** I den ordning de stoppade. `late` är den som stoppades automatiskt. */
  stops: { player: string, at: number, late?: true }[]
  finished: boolean
}

const COUNTDOWN = 10000
const LIMIT = 6 * 60000

export const timingActive = (game: Game) => !!game.timing && !game.timing.finished

export function startTiming(game: Game, context: RoundContext): Game | undefined {
  const participants = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  if (!game.phase.startsWith('round-') || participants.length < 2) return
  const timing = { participants, start: context.now + COUNTDOWN, running: false, stops: [], finished: false }
  return { ...game, ready: undefined, overrides: undefined, wait: undefined, timing }
}

/** När servern själv ska agera: då klockan startar och vid tidsgränsen. */
export function timingCloses(timing: Timing): number {
  return timing.finished ? Infinity : timing.running ? timing.start + LIMIT : timing.start
}

export function stopTiming(game: Game, player: string, context: RoundContext): Game | undefined {
  const { timing } = game
  if (!timing || timing.finished || context.now < timing.start || !timing.participants.includes(player)
    || timing.stops.some(stop => stop.player === player)) return
  if (context.now >= timing.start + LIMIT) return expire(game, timing)
  return { ...game, timing: { ...timing, running: true, stops: [...timing.stops, { player, at: context.now }] } }
}

export function timeoutTiming(game: Game, context: RoundContext): Game | undefined {
  const timing = game.timing!
  if (timingCloses(timing) > context.now) return
  return context.now >= timing.start + LIMIT ? expire(game, timing) : { ...game, timing: { ...timing, running: true } }
}

// Sex minuter har gått: de som är kvar stoppas och hamnar sist.
function expire(game: Game, timing: Timing): Game {
  const missing = timing.participants.filter(p => !timing.stops.some(stop => stop.player === p))
  const late = missing.map(player => ({ player, at: timing.start + LIMIT, late: true as const }))
  return { ...game, timing: { ...timing, running: true, stops: [...timing.stops, ...late] } }
}

/** Tar bort den som har lämnat och avslutar när ingen är kvar att vänta på. Frånkopplade väntas in. */
export function syncTiming(game: Game): Game {
  const { timing } = game
  if (!timing || timing.finished) return game
  const participants = timing.participants.filter(p => !game.left.includes(p))
  const stops = timing.stops.filter(stop => participants.includes(stop.player))
  return { ...game, timing: { ...timing, participants, stops, finished: stops.length === participants.length } }
}

export function timingView(game: Game, timing: Timing, player: string | undefined, now: number): NonNullable<GameView['timing']> {
  const mine = timing.stops.find(stop => stop.player === player)
  const stage = timing.finished ? 'done' : timing.running ? 'running' : 'countdown'
  return {
    stage,
    ...stage === 'countdown' && { countdown: Math.max(0, timing.start - now) },
    stopped: timing.stops.map(stop => game.players.indexOf(stop.player) + 1),
    ...player !== undefined && timing.participants.includes(player) && { me: { stopped: !!mine, ...mine?.late && { late: true } } }
  }
}
