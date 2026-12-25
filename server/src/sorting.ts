import type { GameView } from '@tomteland/shared'
import type { Game, RoundContext } from './engine.js'

// Sorteringskampen (#518): alla startar samtidigt och stoppar var sin tid på mobilen.
// Reglerna står i docs/specs/minispel/sorteringskampen.md. Tiderna lämnar aldrig servern före start.
// Ballongtävlingen (#525) har samma tidtagning, stopp och tidsgräns, och skiljs bara åt av `kind`.
export type Sorting = {
  /** Saknas i Sorteringskampen. */
  kind?: 'balloons'
  participants: string[]
  /** När nedräkningen börjar, efter förberedelsen. */
  countdown: number
  /** När klockan startar, efter nedräkningen. */
  start: number
  /** Sätts när servern har sagt till att förberedelsen är slut. */
  counting?: true
  running: boolean
  /** I den ordning de stoppade. `missed` är den som inte blev klar inom tidsgränsen. */
  stops: { player: string, at: number, missed?: true }[]
  finished: boolean
}

export const PREPARATION = 60000
const COUNTDOWN = 10000
export const LIMIT = 600000

export const sortingActive = (game: Game) => !!game.sorting && !game.sorting.finished

export function startSorting(game: Game, context: RoundContext, kind?: Sorting['kind']): Game | undefined {
  const participants = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  if (!game.phase.startsWith('round-') || participants.length < 2) return
  const countdown = context.now + PREPARATION
  const sorting: Sorting = { ...kind && { kind }, participants, countdown, start: countdown + COUNTDOWN, running: false, stops: [], finished: false }
  return { ...game, ready: undefined, overrides: undefined, wait: undefined, sorting }
}

/** När servern själv ska agera: då nedräkningen börjar, då klockan startar och vid tidsgränsen. */
export function sortingCloses(sorting: Sorting): number {
  return sorting.finished ? Infinity : sorting.running ? sorting.start + LIMIT : sorting.counting ? sorting.start : sorting.countdown
}

export function stopSorting(game: Game, player: string, context: RoundContext): Game | undefined {
  const { sorting } = game
  if (!sorting || sorting.finished || context.now < sorting.start || !sorting.participants.includes(player)
    || sorting.stops.some(stop => stop.player === player)) return
  if (context.now >= sorting.start + LIMIT) return expire(game, sorting)
  return { ...game, sorting: { ...sorting, running: true, stops: [...sorting.stops, { player, at: context.now }] } }
}

export function timeoutSorting(game: Game, context: RoundContext): Game | undefined {
  const sorting = game.sorting!
  if (sortingCloses(sorting) > context.now) return
  if (context.now >= sorting.start + LIMIT) return expire(game, sorting)
  return { ...game, sorting: { ...sorting, ...context.now < sorting.start ? { counting: true as const } : { running: true } } }
}

// Tidsgränsen är nådd: de som är kvar räknas som ”Inte klar”.
function expire(game: Game, sorting: Sorting): Game {
  const missing = sorting.participants.filter(p => !sorting.stops.some(stop => stop.player === p))
  const late = missing.map(player => ({ player, at: sorting.start + LIMIT, missed: true as const }))
  return { ...game, sorting: { ...sorting, running: true, stops: [...sorting.stops, ...late] } }
}

/** Tar bort den som har lämnat och avslutar när ingen är kvar att vänta på. Frånkopplade väntas in. */
export function syncSorting(game: Game): Game {
  const { sorting } = game
  if (!sorting || sorting.finished) return game
  const participants = sorting.participants.filter(p => !game.left.includes(p))
  const stops = sorting.stops.filter(stop => participants.includes(stop.player))
  return { ...game, sorting: { ...sorting, participants, stops, finished: stops.length === participants.length } }
}

export function sortingView(game: Game, sorting: Sorting, player: string | undefined, now: number): NonNullable<GameView['sorting']> {
  const stage = sorting.finished ? 'done' : sorting.running ? 'running' : now < sorting.countdown ? 'preparation' : 'countdown'
  const elapsed = (at: number) => at - sorting.start
  const view: NonNullable<GameView['sorting']> = { ...sorting.kind && { kind: sorting.kind }, stage }
  if (stage === 'preparation') view.remaining = sorting.countdown - now
  if (stage === 'countdown') view.remaining = sorting.start - now
  if (player === undefined) {
    // TV:n: klockan och alla deltagare i ordning från plats 1. Ingen tid visas för den som inte har stoppat.
    if (stage === 'running') view.clock = elapsed(now)
    view.times = game.players.flatMap((p, index) => {
      if (game.left.includes(p) || !sorting.participants.includes(p)) return []
      const seat = index + 1
      const stop = sorting.stops.find(s => s.player === p)
      if (!stop) return [{ seat, ...stage === 'done' && { missed: true as const } }]
      return [{ seat, ...stop.missed ? { missed: true as const } : { stopped: true as const, ms: elapsed(stop.at) } }]
    })
    return view
  }
  if (!sorting.participants.includes(player)) return view
  const mine = sorting.stops.find(stop => stop.player === player)
  view.me = mine?.missed ? { stopped: false, missed: true }
    : mine ? { stopped: true, ms: elapsed(mine.at) }
    : stage === 'running' ? { stopped: false, ms: elapsed(now) }
    : { stopped: false }
  return view
}
