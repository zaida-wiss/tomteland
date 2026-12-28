import { randomInt } from 'node:crypto'
import type { GameView } from '@tomteland/shared'
import type { Game, RoundContext } from './engine.js'
import { POT_PER_PLAYER, prizes } from './pot.js'

// Skridskoåkningen (#1016): serverns regler. Mobilen tolkar kameran och skickar bara rörelser. Servern räknar var
// nisserna är. Reglerna står i docs/specs/minispel/SKRIDSKOAKNING.md.
export type Move = 'push' | 'jump' | 'duck' | 'left' | 'right'
export const MOVES: Move[] = ['push', 'jump', 'duck', 'left', 'right']
export type Obstacle = { at: number, kind: 'log' | 'hole' | 'branch', side?: 'left' | 'right' }

export const ROUNDS = 6
/** Banan mäts i tag. */
export const TRACK = 30
/** Hindrens platser på banan. Alla åker samma bana. */
const PLACES = [6, 12, 18, 24]
export const ROUND_LIMIT = 60000
/** Före första omgången ställer man upp mobilen. */
export const FIRST_COUNTDOWN = 30000
export const COUNTDOWN = 8000
/** Snabbare tag än så räknas inte. */
export const PUSH_GAP = 250
/** En rörelse strax före ett hinder räcker. */
const EARLY = 1500

export type Skater = { pos: number, passed: number, pushed?: number, move?: { move: Move, at: number }, ms?: number }
export type Skating = {
  round: number
  /** Vilka som åker tillsammans (#1052). En omgång är ett heat. */
  heats: string[][]
  /** När omgången börjar, efter nedräkningen. */
  start: number
  running?: true
  track: Obstacle[]
  skaters: Record<string, Skater>
  /** Sammanlagd tid över de omgångar som är klara. Den som inte kom i mål får tidsgränsen. */
  totals: Record<string, number>
  /** De som har kommit i mål minst en gång. */
  arrived: string[]
  /** Sätts medan spelet är pausat. */
  frozen?: number
  finished?: boolean
  results?: { player: string, place: number, ms: number, amount: number }[]
}

export const clears = (kind: Obstacle['kind'], move: Move) =>
  kind === 'log' ? move === 'jump' : kind === 'branch' ? move === 'duck' : move === 'jump' || move === 'left' || move === 'right'

export const skatingActive = (game: Game) => !!game.skating && !game.skating.finished

type Draw = (limit: number) => number
// Alla tre sorterna finns på varje bana. Ordningen lottas.
function drawTrack(draw: Draw): Obstacle[] {
  const kinds: Obstacle['kind'][] = ['log', 'hole', 'branch']
  kinds.push(kinds[draw(kinds.length)]!)
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = draw(i + 1);
    [kinds[i], kinds[j]] = [kinds[j]!, kinds[i]!]
  }
  // Pilen före ett hål visar en väg förbi. Alla rörelser som klarar hålet räknas ändå.
  return PLACES.map((at, index) => ({ at, kind: kinds[index]!, ...kinds[index] === 'hole' && { side: draw(2) ? 'right' as const : 'left' as const } }))
}

const lineUp = (players: string[]): Record<string, Skater> => Object.fromEntries(players.map(p => [p, { pos: 0, passed: 0 }]))

// Upp till fem åker samtidigt. Fler delas i heat om två till tre, och med många högst sex heat (#1052). Ingen åker ensam.
export function heatSizes(count: number): number[] {
  const heats = count <= 5 ? 1 : Math.min(6, Math.ceil(count / 3))
  return Array.from({ length: heats }, (_, i) => Math.floor(count / heats) + (i < count % heats ? 1 : 0))
}
// Alla heat åker lika många gånger, så att de sammanlagda tiderna går att jämföra.
const roundsFor = (heats: number) => heats * Math.floor(ROUNDS / heats)
const heatOf = (skating: Pick<Skating, 'round' | 'heats'>) => (skating.round - 1) % skating.heats.length

export function startSkating(game: Game, context: RoundContext): Game | undefined {
  const players = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  if (players.length < 2) return
  const queue = [...players]
  const heats = heatSizes(players.length).map(size => queue.splice(0, size))
  const skating: Skating = { round: 1, heats, start: context.now + FIRST_COUNTDOWN, track: drawTrack(context.draw ?? randomInt), skaters: lineUp(heats[0]!), totals: {}, arrived: [] }
  return { ...game, ready: undefined, overrides: undefined, wait: undefined, skating }
}

/** När servern själv ska agera: då omgången börjar och vid tidsgränsen. */
export function skatingCloses(skating: Skating): number {
  return skating.finished || skating.frozen !== undefined ? Infinity : skating.running ? skating.start + ROUND_LIMIT : skating.start
}

function advance(skating: Skating, skater: Skater, move: Move, at: number): Skater | undefined {
  if (at < skating.start || skater.ms !== undefined) return
  const next = skating.track[skater.passed]
  const waiting = next && skater.pos === next.at
  if (move !== 'push') {
    return waiting && clears(next.kind, move) ? { ...skater, passed: skater.passed + 1, move: undefined } : { ...skater, move: { move, at } }
  }
  if (waiting || at - (skater.pushed ?? -PUSH_GAP) < PUSH_GAP) return
  const pos = skater.pos + 1
  const over = next && pos === next.at && skater.move && at - skater.move.at <= EARLY && clears(next.kind, skater.move.move)
  return { ...skater, pos, pushed: at, ...over && { passed: skater.passed + 1, move: undefined }, ...pos >= TRACK && { ms: at - skating.start } }
}

/** Rörelser från mobilerna, samlade sedan förra gången. Inget resultat när ingen av dem räknas. */
export function moveSkaters(game: Game, moves: { player: string, move: Move, at: number }[]): Game | undefined {
  const { skating } = game
  if (!skating || skating.finished || game.paused) return
  const skaters = { ...skating.skaters }
  let changed = false
  for (const { player, move, at } of moves) {
    const skater = skaters[player] && advance(skating, skaters[player], move, at)
    if (skater) { skaters[player] = skater; changed = true }
  }
  return changed ? { ...game, skating: { ...skating, running: true, skaters } } : undefined
}

export function timeoutSkating(game: Game, context: RoundContext): Game | undefined {
  const skating = game.skating!
  if (skatingCloses(skating) > context.now) return
  return context.now >= skating.start + ROUND_LIMIT ? endRound(game, skating, context) : { ...game, skating: { ...skating, running: true } }
}

/** Paus stoppar klockan. Den som har lämnat tas bort, och omgången slutar när alla anslutna är i mål. */
export function syncSkating(game: Game, context: RoundContext): Game {
  let skating = game.skating
  if (!skating || skating.finished) return game
  if (game.paused) return skating.frozen === undefined ? { ...game, skating: { ...skating, frozen: context.now } } : game
  if (skating.frozen !== undefined) skating = { ...skating, start: skating.start + context.now - skating.frozen, frozen: undefined }
  const here = Object.entries(skating.skaters).filter(([p]) => !game.left.includes(p) && context.online.includes(p))
  const done = context.now >= skating.start && here.length > 0 && here.every(([, skater]) => skater.ms !== undefined)
  if (done) return endRound(game, skating, context)
  return skating === game.skating ? game : { ...game, skating }
}

function endRound(game: Game, skating: Skating, context: RoundContext): Game {
  const players = skating.heats.flat().filter(p => !game.left.includes(p))
  const raced = players.filter(p => skating.skaters[p])
  const totals = { ...skating.totals }
  for (const p of raced) totals[p] = (totals[p] ?? 0) + (skating.skaters[p]!.ms ?? ROUND_LIMIT)
  const arrived = players.filter(p => skating.arrived.includes(p) || skating.skaters[p]?.ms !== undefined)
  if (skating.round < roundsFor(skating.heats.length)) {
    const round = skating.round + 1
    const next = skating.heats[heatOf({ round, heats: skating.heats })]!.filter(p => !game.left.includes(p))
    return { ...game, skating: { ...skating, round, start: context.now + COUNTDOWN, running: undefined, track: drawTrack(context.draw ?? randomInt), skaters: lineUp(next), totals, arrived } }
  }
  // Potten delas efter sammanlagd tid mellan dem som har kommit i mål någon gång.
  const order = [...players].sort((a, b) => totals[a]! - totals[b]!)
  const prize = prizes(POT_PER_PLAYER * players.length, arrived.length)
  let paid = 0
  const results = order.map((player, index) => ({ player, place: index + 1, ms: totals[player]!, amount: arrived.includes(player) ? prize[paid++]! : 0 }))
  const coins = { ...game.coins }
  for (const { player, amount } of results) if (amount) coins[player] = (coins[player] ?? 0) + amount
  return { ...game, coins, skating: { ...skating, totals, arrived, finished: true, results } }
}

export const skipSkating = (game: Game): Game => ({ ...game, skating: { ...game.skating!, finished: true } })

export function skatingView(game: Game, skating: Skating, player: string | undefined, now: number): NonNullable<GameView['skating']> {
  const seat = (name: string) => game.players.indexOf(name) + 1
  const at = skating.frozen ?? now
  const stage = skating.finished ? 'done' : at >= skating.start ? 'racing' : 'countdown'
  const waitingFor = (skater: Skater) => {
    const next = skating.track[skater.passed]
    return next && skater.pos === next.at ? next.kind : undefined
  }
  const state = (name: string, skater: Skater) => ({ seat: seat(name), pos: skater.pos, ...waitingFor(skater) && { waiting: waitingFor(skater) }, ...skater.ms !== undefined && { ms: skater.ms } })
  const mine = player === undefined ? undefined : skating.skaters[player]
  return {
    stage, round: skating.round, rounds: roundsFor(skating.heats.length), length: TRACK,
    heat: heatOf(skating) + 1, heats: skating.heats.length,
    ...player !== undefined && skating.heats.some(heat => heat.includes(player)) && { turn: skating.heats.findIndex(heat => heat.includes(player)) + 1 },
    remaining: Math.max(0, (stage === 'countdown' ? skating.start : skating.start + ROUND_LIMIT) - at),
    // Banan och de andra visas på TV:n.
    track: player === undefined ? skating.track : [],
    racers: player === undefined ? Object.entries(skating.skaters).filter(([p]) => !game.left.includes(p)).map(([p, skater]) => state(p, skater)) : [],
    ...player === undefined && skating.results && { results: skating.results.map(r => ({ seat: seat(r.player), place: r.place, ms: r.ms, amount: r.amount })) },
    ...mine && { me: state(player!, mine) }
  }
}
