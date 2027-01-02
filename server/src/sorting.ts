import { randomInt } from 'node:crypto'
import type { GameView } from '@tomteland/shared'
import { ownStart, pressStart, startsItself, startWaiting, waitsForStart } from './childStart.js'
import type { Game, RoundContext } from './engine.js'
import { timePoints } from './timePoints.js'

// Sorteringskampen (#518): alla startar samtidigt och stoppar var sin tid på mobilen.
// Reglerna står i docs/specs/minispel/sorteringskampen.md. Tiderna lämnar aldrig servern före start.
// Ballongtävlingen (#525) har samma tidtagning, stopp och tidsgräns, och skiljs bara åt av `kind`.
// #519: resultatlistan. Poängen går på tiden (#1218). #521: grupper i omgångar, där de som väntar kan flyttas före start.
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
  /** Barnen och när de själva startade sin klocka (#1262). */
  children?: string[]
  starts?: Record<string, number>
  /** I den ordning de stoppade. `missed` är den som inte blev klar inom tidsgränsen. */
  stops: { player: string, at: number, missed?: true }[]
  finished: boolean
  /** Utfallet för alla omgångar som är klara, i ordning. Tomtepengarna betalas ut en gång per omgång. */
  results: Result[]
  /** Omgångar vars pott väntar på en omstart (#522). `redo` är de som ännu inte har spelat om. */
  held?: Held[]
}
type Done = { player: string, ms?: number, missed?: true }
type Held = { round: number, done: Done[], redo: string[] }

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
  const sorting: Sorting = arrange({ ...kind && { kind }, waiting, children: waiting.filter(p => context.child?.includes(p)), size: online.length, round: 1, participants: waiting, countdown, start: countdown + COUNTDOWN, running: false, stops: [], finished: false, results: [] })
  return { ...game, ready: undefined, overrides: undefined, wait: undefined, sorting }
}

/** När servern själv ska agera: då nedräkningen börjar, då klockan startar och vid tidsgränsen. */
export function sortingCloses(sorting: Sorting): number {
  return sorting.finished ? Infinity : sorting.running ? Math.min(startsItself(sorting), sorting.start + LIMIT) : sorting.counting ? sorting.start : sorting.countdown
}

export function stopSorting(game: Game, player: string, context: RoundContext): Game | undefined {
  const { sorting } = game
  if (!sorting || sorting.finished || context.now < ownStart(sorting, player) || !sorting.participants.includes(player)
    || sorting.stops.some(stop => stop.player === player)) return
  if (context.now >= sorting.start + LIMIT) return expire(game, sorting)
  return { ...game, sorting: { ...sorting, running: true, stops: [...sorting.stops, { player, at: context.now }] } }
}

/** Barnet startar sin egen klocka (#1262). */
export function beginSorting(game: Game, player: string, context: RoundContext): Game | undefined {
  const { sorting } = game
  if (!sorting || sorting.finished) return
  const next = pressStart(sorting, player, context.now)
  return next && { ...game, sorting: { ...next, running: true } }
}

export function timeoutSorting(game: Game, context: RoundContext): Game | undefined {
  const sorting = game.sorting!
  if (sortingCloses(sorting) > context.now) return
  if (context.now >= sorting.start + LIMIT) return expire(game, sorting)
  return { ...game, sorting: context.now < sorting.start ? { ...sorting, counting: true } : { ...startWaiting(sorting, context.now), running: true } }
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

/** TV:n ogiltigförklarar en tävlandes omgång (#522). Spelaren ställs i startkön på plats `to`, och omgångens pott väntar. */
export function redoSorting(game: Game, seat: number, to: number, context: RoundContext): Game | undefined {
  const { sorting } = game
  const player = game.players[seat - 1]
  if (!sorting || sorting.finished || sorting.kind || context.now < sorting.start || context.now >= sorting.start + LIMIT
    || !sorting.participants.includes(player)) return
  const participants = sorting.participants.filter(p => p !== player)
  const queue = sorting.waiting.filter(p => !sorting.participants.includes(p))
  if (!Number.isInteger(to) || to < 0 || to > queue.length) return
  queue.splice(to, 0, player)
  const held = sorting.held ?? []
  // Den som redan väntar på sin omstart hör kvar till sin första omgång.
  const next = held.some(entry => entry.redo.includes(player)) ? held
    : held.some(entry => entry.round === sorting.round) ? held.map(entry => entry.round === sorting.round ? { ...entry, redo: [...entry.redo, player] } : entry)
    : [...held, { round: sorting.round, done: [], redo: [player] }]
  return { ...game, sorting: { ...sorting, running: true, waiting: [...participants, ...queue], participants, stops: sorting.stops.filter(stop => stop.player !== player), starts: Object.fromEntries(Object.entries(sorting.starts ?? {}).filter(([name]) => name !== player)), held: next } }
}

/** Tar bort den som har lämnat. När en omgång är klar betalas dess pott ut en gång och nästa omgång börjar, eller spelet slutar. Frånkopplade väntas in. */
export function syncSorting(game: Game, now?: number): Game {
  const { sorting } = game
  if (!sorting || sorting.finished) return game
  const waiting = sorting.waiting.filter(p => !game.left.includes(p))
  const participants = sorting.participants.filter(p => !game.left.includes(p))
  const stops = sorting.stops.filter(stop => participants.includes(stop.player))
  const held = sorting.held?.map(entry => ({ ...entry, done: entry.done.filter(d => !game.left.includes(d.player)), redo: entry.redo.filter(p => !game.left.includes(p)) }))
  // Före start följer gruppen väntelistan. Under klockan behålls den som den är.
  const next = arrangeable(sorting, now ?? sorting.start) ? arrange({ ...sorting, waiting, held, size: Math.min(sorting.size, Math.max(waiting.length, 1)) })
    : { ...sorting, waiting, participants, stops, held }
  const rest = waiting.filter(p => !participants.includes(p))
  if (stops.length < participants.length) {
    // Den som skulle börja om har lämnat före sin nya start: potterna som väntade på hen betalas.
    if (!held?.some(entry => !entry.redo.length && entry.round < sorting.round)) return { ...game, sorting: next }
    return settle(game, next, held.filter(entry => entry.round < sorting.round), held.filter(entry => entry.round >= sorting.round))
  }
  // Klockan är stoppad för alla: tiderna läggs till sin omgång. En omstart hör till den omgång där den avbröts.
  const entries = held?.map(entry => ({ ...entry, done: [...entry.done], redo: [...entry.redo] })) ?? []
  let current = entries.find(entry => entry.round === sorting.round)
  if (!current) entries.push(current = { round: sorting.round, done: [], redo: [] })
  for (const stop of stops) {
    const entry = entries.find(e => e.redo.includes(stop.player)) ?? current
    entry.redo = entry.redo.filter(p => p !== stop.player)
    entry.done.push({ player: stop.player, ...stop.missed ? { missed: true as const } : { ms: stop.at - ownStart(sorting, stop.player) } })
  }
  if (!rest.length) return settle(game, { ...next, waiting: [], participants, stops, finished: true }, entries, [])
  const countdown = (now ?? sorting.start) + PREPARATION
  const following = arrange({ ...next, waiting: rest, round: sorting.round + 1, countdown, start: countdown + COUNTDOWN, running: false, counting: undefined, starts: undefined, stops: [] })
  return settle(game, following, entries, [])
}

// Betalar ut de omgångar som ingen längre väntar på, och håller kvar resten.
function settle(game: Game, sorting: Sorting, entries: Held[], later: Held[]): Game {
  const outcome = entries.filter(entry => !entry.redo.length).flatMap(entry => outcomeOf(game, entry))
  const held = [...entries.filter(entry => entry.redo.length), ...later]
  const coins = { ...game.coins }
  for (const { player, amount } of outcome) if (amount > 0) coins[player] = (coins[player] ?? 0) + amount
  const results = [...sorting.results, ...outcome].sort((a, b) => a.round - b.round)
  return { ...game, coins, sorting: { ...sorting, results, held: held.length ? held : undefined } }
}

/** TV:n hoppar över. Omstarter som inte blev av hindrar inte dem som blev klara från att få sin del. */
export function skipSorting(game: Game): Game {
  const { held, ...sorting } = game.sorting!
  return settle(game, { ...sorting, finished: true }, (held ?? []).map(entry => ({ ...entry, redo: [] })), [])
}

// Var och en som blev klar får poäng efter sin tid (#1218), och placeras efter den.
function outcomeOf(game: Game, { round, done }: Held): Result[] {
  const finishers = done.filter(d => !d.missed).sort((a, b) => a.ms! - b.ms!)
  const placed = finishers.map((d, index) => ({ player: d.player, round, place: index + 1, amount: timePoints(d.ms!, LIMIT), ms: d.ms }))
  // Den som inte blev klar listas i platsordning, inte i slumpad startordning.
  const late = done.filter(d => d.missed).sort((a, b) => game.players.indexOf(a.player) - game.players.indexOf(b.player)).map(d => ({ player: d.player, round, amount: 0, missed: true as const }))
  return [...placed, ...late]
}

export function sortingView(game: Game, sorting: Sorting, player: string | undefined, now: number): NonNullable<GameView['sorting']> {
  const stage = sorting.finished ? 'done' : sorting.running ? 'running' : now < sorting.countdown ? 'preparation' : 'countdown'
  const elapsed = (name: string, at: number) => at - ownStart(sorting, name)
  const seatOf = (name: string) => game.players.indexOf(name) + 1
  const queue = sorting.waiting.filter(p => !sorting.participants.includes(p)).length
  const rounds = sorting.finished ? sorting.round : sorting.round + Math.ceil(queue / sorting.size)
  const view: NonNullable<GameView['sorting']> = { ...sorting.kind && { kind: sorting.kind }, stage, size: sorting.size, ...rounds > 1 && { round: sorting.round, rounds } }
  if (stage === 'preparation') view.remaining = sorting.countdown - now
  if (stage === 'countdown') view.remaining = sorting.start - now
  if (stage === 'preparation' || stage === 'countdown') {
    view.materials = { bowls: 2 * sorting.participants.length }
  }
  if (player === undefined) {
    // TV:n: startordningen före start, sedan klockan och gruppens tider. Efter att alla är klara visas allas resultat.
    if (stage === 'preparation' || stage === 'countdown') view.order = sorting.waiting.map(seatOf)
    if (stage === 'running') view.clock = now - sorting.start
    if (stage === 'running' && queue > 0) view.queue = queue
    if (stage === 'done') {
      view.times = sorting.results.map(result => ({ seat: seatOf(result.player), ...rounds > 1 && { round: result.round }, ...result.missed ? { missed: true as const } : { stopped: true as const, ms: result.ms }, amount: result.amount }))
    } else if (stage === 'running') {
      const stopped = sorting.stops.filter(stop => !stop.missed && sorting.participants.includes(stop.player))
      const ordered = stopped.map(stop => ({ seat: seatOf(stop.player), stopped: true as const, ms: elapsed(stop.player, stop.at) })).sort((a, b) => a.ms - b.ms)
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
  // Klar, men potten väntar på en omstart: den egna tiden syns ändå.
  const waits = sorting.held?.flatMap(entry => entry.done).find(d => d.player === player)
  if (waits) {
    view.me = waits.missed ? { stopped: false, missed: true } : { stopped: true, ms: waits.ms }
    return view
  }
  if (!sorting.participants.includes(player)) return view
  const mine = sorting.stops.find(stop => stop.player === player)
  view.me = mine?.missed ? { stopped: false, missed: true }
    : mine ? { stopped: true, ms: elapsed(player, mine.at) }
    : stage !== 'done' && waitsForStart(sorting, player, now) ? { stopped: false, start: true }
    : stage === 'running' ? { stopped: false, ms: elapsed(player, now) }
    : { stopped: false }
  return view
}

/** Det TV:n läser upp (#1407), samma text som på skärmen. */
export const sortingManuscript = (): Record<string, string> => ({
  'sorteringskampen-instruktion':
    'Ta två skålar per person, med en matsked föremål i varje. Använd två olika sorter, som skiljer sig både i färg och i form. ' +
    'Byt plats på hela innehållet i skålarna. Snabbast korrekt genomförda byte vinner. ' +
    'Flytta två bollar samtidigt, en i varje hand, så länge det går. Byt inte hand på samma boll under förflyttningen. ' +
    'Du får korsa armarna. Om bara en boll återstår får du flytta den separat.',
  'vand-mobilen': 'Vänd mobilen med baksidan uppåt.'
})
