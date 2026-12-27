import { randomInt } from 'node:crypto'
import type { GameView } from '@tomteland/shared'
import type { Game, RoundContext } from './engine.js'
import { POT_PER_PLAYER, prizes } from './pot.js'

// Sorteringskampen (#518): alla startar samtidigt och stoppar var sin tid på mobilen.
// Reglerna står i docs/specs/minispel/sorteringskampen.md. Tiderna lämnar aldrig servern före start.
// Ballongtävlingen (#525) har samma tidtagning, stopp och tidsgräns, och skiljs bara åt av `kind`.
// #519: resultatlistan och potten. #521: grupper i omgångar, där de som väntar kan flyttas före start.
export type Result = { player: string, round: number, place?: number, amount: number, ms?: number, missed?: true }
export type Sorting = {
  /** Saknas i Sorteringskampen. */
  kind?: 'balloons'
  /** Alla som ännu inte har tävlat, i startordning. Gruppen som tävlar nu står först. */
  waiting: string[]
  /** Hur många som tävlar samtidigt. */
  size: number
  round: number
  /** Gruppen som tävlar i den här omgången. */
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
  /** Utfallet för alla omgångar som är klara, i ordning. Tomtepengarna betalas ut en gång per omgång. */
  results: Result[]
}

export const PREPARATION = 60000
const COUNTDOWN = 10000
export const LIMIT = 360000

export const sortingActive = (game: Game) => !!game.sorting && !game.sorting.finished

const arrange = (sorting: Sorting): Sorting => ({ ...sorting, participants: sorting.waiting.slice(0, sorting.size) })

// Ordningen kan ändras bara före start: under förberedelsen och inte när nedräkningen har börjat.
const arrangeable = (sorting: Sorting, now: number) => !sorting.finished && !sorting.running && !sorting.counting && now < sorting.countdown

export function startSorting(game: Game, context: RoundContext, kind?: Sorting['kind']): Game | undefined {
  const online = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  if (!game.phase.startsWith('round-') || online.length < 2) return
  const draw = context.draw ?? randomInt
  // Fisher–Yates: startordningen slumpas.
  const waiting = [...online]
  for (let i = waiting.length - 1; i > 0; i--) {
    const j = draw(i + 1);
    [waiting[i], waiting[j]] = [waiting[j], waiting[i]]
  }
  const countdown = context.now + PREPARATION
  const sorting: Sorting = arrange({ ...kind && { kind }, waiting, size: online.length, round: 1, participants: waiting, countdown, start: countdown + COUNTDOWN, running: false, stops: [], finished: false, results: [] })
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

/** TV:n väljer hur många som tävlar samtidigt. Ordningen följer väntelistan. */
export function setSortingSize(game: Game, size: number, context: RoundContext): Game | undefined {
  const { sorting } = game
  if (!sorting || !arrangeable(sorting, context.now) || !Number.isInteger(size) || size < 1 || size > sorting.waiting.length) return
  return { ...game, sorting: arrange({ ...sorting, size }) }
}

/** TV:n flyttar en väntande deltagare till en ny plats i väntelistan. Den som tävlar eller är klar står inte kvar här. */
export function moveWaiting(game: Game, seat: number, to: number, context: RoundContext): Game | undefined {
  const { sorting } = game
  const from = sorting ? sorting.waiting.indexOf(game.players[seat - 1]) : -1
  if (!sorting || !arrangeable(sorting, context.now) || from < 0 || !Number.isInteger(to) || to < 0 || to >= sorting.waiting.length || to === from) return
  const waiting = [...sorting.waiting]
  const [moved] = waiting.splice(from, 1)
  waiting.splice(to, 0, moved)
  return { ...game, sorting: arrange({ ...sorting, waiting }) }
}

/** Tar bort den som har lämnat. När en omgång är klar betalas dess pott ut en gång och nästa omgång börjar, eller spelet slutar. Frånkopplade väntas in. */
export function syncSorting(game: Game, now?: number): Game {
  const { sorting } = game
  if (!sorting || sorting.finished) return game
  const waiting = sorting.waiting.filter(p => !game.left.includes(p))
  const participants = sorting.participants.filter(p => !game.left.includes(p))
  const stops = sorting.stops.filter(stop => participants.includes(stop.player))
  // Före start följer gruppen väntelistan. Under klockan behålls den som den är.
  const next = arrangeable(sorting, now ?? sorting.start) ? arrange({ ...sorting, waiting, size: Math.min(sorting.size, Math.max(waiting.length, 1)) })
    : { ...sorting, waiting, participants, stops }
  if (stops.length < participants.length) return { ...game, sorting: next }
  const outcome = outcomeOf(game, participants, stops, sorting)
  const coins = { ...game.coins }
  for (const { player, amount } of outcome) if (amount > 0) coins[player] = (coins[player] ?? 0) + amount
  const results = [...sorting.results, ...outcome]
  const rest = waiting.filter(p => !participants.includes(p))
  if (!rest.length) return { ...game, coins, sorting: { ...next, waiting: [], participants, stops, finished: true, results } }
  const countdown = (now ?? sorting.start) + PREPARATION
  const following = arrange({ ...next, waiting: rest, round: sorting.round + 1, countdown, start: countdown + COUNTDOWN, running: false, counting: undefined, stops: [], results })
  return { ...game, coins, sorting: following }
}

// Potten för omgången är 50 per deltagare i gruppen. Den delas efter placering bland dem som blev klara. Ballongtävlingen delar inte ut något.
function outcomeOf(game: Game, participants: string[], stops: Sorting['stops'], sorting: Sorting): Result[] {
  const done = stops.filter(stop => !stop.missed)
  const pot = sorting.kind ? 0 : POT_PER_PLAYER * participants.length
  const prize = prizes(pot, done.length)
  const placed = done.map((stop, index) => ({ player: stop.player, round: sorting.round, place: index + 1, amount: prize[index], ms: stop.at - sorting.start }))
  // Den som inte blev klar listas i platsordning, inte i slumpad startordning.
  const late = stops.filter(stop => stop.missed).sort((a, b) => game.players.indexOf(a.player) - game.players.indexOf(b.player)).map(stop => ({ player: stop.player, round: sorting.round, amount: 0, missed: true as const }))
  return [...placed, ...late]
}

export function sortingView(game: Game, sorting: Sorting, player: string | undefined, now: number): NonNullable<GameView['sorting']> {
  const stage = sorting.finished ? 'done' : sorting.running ? 'running' : now < sorting.countdown ? 'preparation' : 'countdown'
  const elapsed = (at: number) => at - sorting.start
  const seatOf = (name: string) => game.players.indexOf(name) + 1
  const rounds = sorting.round - 1 + Math.ceil(sorting.waiting.length / sorting.size)
  const view: NonNullable<GameView['sorting']> = { ...sorting.kind && { kind: sorting.kind }, stage, size: sorting.size, ...rounds > 1 && { round: sorting.round, rounds } }
  if (stage === 'preparation') view.remaining = sorting.countdown - now
  if (stage === 'countdown') view.remaining = sorting.start - now
  if (stage === 'preparation' || stage === 'countdown') {
    view.materials = { bowls: 2 * sorting.participants.length }
  }
  if (player === undefined) {
    // TV:n: startordningen före start, sedan klockan och gruppens tider. Efter att alla är klara visas allas resultat.
    if (stage === 'preparation' || stage === 'countdown') view.order = sorting.waiting.map(seatOf)
    if (stage === 'running') view.clock = elapsed(now)
    if (stage === 'done') {
      view.times = sorting.results.map(result => ({ seat: seatOf(result.player), ...rounds > 1 && { round: result.round }, ...result.missed ? { missed: true as const } : { stopped: true as const, ms: result.ms }, amount: result.amount }))
    } else if (stage === 'running') {
      const stopped = sorting.stops.filter(stop => !stop.missed && sorting.participants.includes(stop.player))
      const ordered = [...stopped].sort((a, b) => a.at - b.at).map(stop => ({ seat: seatOf(stop.player), stopped: true as const, ms: elapsed(stop.at) }))
      const pending = sorting.participants.filter(p => !stopped.some(stop => stop.player === p)).map(seatOf).sort((a, b) => a - b).map(seat => ({ seat }))
      view.times = [...ordered, ...pending]
    }
    return view
  }
  const result = sorting.results.find(r => r.player === player)
  if (result) {
    view.me = result.missed ? { stopped: false, missed: true, amount: 0 } : { stopped: true, ms: result.ms, amount: result.amount }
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
