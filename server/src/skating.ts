import { randomInt } from 'node:crypto'
import type { GameView } from '@tomteland/shared'
import type { Game, RoundContext } from './engine.js'
import { average, timePoints } from './timePoints.js'

// Skridskoåkningen (#1016): serverns regler. Mobilen tolkar kameran och skickar bara rörelser. Servern räknar var
// nisserna är. Reglerna står i docs/specs/minispel/SKRIDSKOAKNING.md.
export type Move = 'sprint' | 'push' | 'jump' | 'duck' | 'left' | 'right'
export const MOVES: Move[] = ['sprint', 'push', 'jump', 'duck', 'left', 'right']
export type Obstacle = { at: number, lane: number, kind: 'line' | 'branch' | 'hole' | 'drift', side?: 'left' | 'right' }
type Kind = Obstacle['kind']
/** Spår framåt på banan, 0 längst till vänster. */
export const LANES = 4
/** Var heatets nissar börjar. Den femte delar spår med den första. */
const START = [1, 2, 0, 3]

/** Så många gånger åker var och en per varv: två, eller en när man är många (#1288, #1398). */
export const rides = (players: number) => players < 12 ? 2 : 1
/** Så många åker samtidigt, högst (ägaren 2027-01-01, #1398). */
const HEAT = 2
/** Banan mäts i tag. */
export const TRACK = 30
/** Hindrens platser på banan. Alla åker samma bana. */
const PLACES = [6, 12, 18, 24]
export const ROUND_LIMIT = 60000
/** Man har redan ställt upp mobilen och övat före Redo (#1159), så första nedräkningen är lika kort som de andra. */
export const FIRST_COUNTDOWN = 8000
export const COUNTDOWN = 8000
/** Snabbare tag än så räknas inte. */
export const PUSH_GAP = 250
/** Så länge ett tag i banan tar när nissen glider av sig själv. */
export const GLIDE = 1000
/** En rörelse så länge före ett hinder räcker, och så länge efter (kamerans fördröjning). Generöst, för barn (#1159). */
export const EARLY = 3500
export const GRACE = 1200
/** Så länge före ett hinder som man minst hinner se det: en skjuts tar aldrig nissen närmare än så (#1159). */
export const WARN = 3000
/** Så länge en omgång där någon kraschat ligger kvar, så att fallet hinner synas. */
export const LINGER = 3000

/** Tiderna räknas från omgångens start, så att en paus bara behöver flytta starten. */
export type Skater = {
  pos: number
  lane: number
  /** När nissen var på `pos`. */
  since: number
  passed: number
  pushed?: number
  /** När varje rörelse senast gjordes. */
  did: Partial<Record<Move, number>>
  /** Senaste rörelsen, så att den syns på TV:n. */
  act?: { move: Move, at: number }
  ms?: number
  /** Kraschen: nissen är ute ur omgången och klockan står. */
  out?: { kind: Kind, ms: number }
}
export type Skating = {
  round: number
  /** Vilka som åker i varje omgång (#1052): ett heat per omgång. */
  heats: string[][]
  /** När omgången börjar, efter nedräkningen. */
  start: number
  running?: true
  /** Så långt in i omgången servern senast räknade, så att samma fall inte väcker den två gånger. */
  checked?: number
  track: Obstacle[]
  skaters: Record<string, Skater>
  /** Sammanlagd tid över de omgångar som är klara. Den som inte kom i mål får tidsgränsen. */
  totals: Record<string, number>
  /** Sammanlagd sträcka: bland dem med samma tid går den som kom längst före. */
  reach: Record<string, number>
  /** Poängen för tiden i de omgångar man kom i mål (#1218). Saknas i spel sparade före dess. */
  points?: Record<string, number>
  /** Vad var och en senast kraschade i, tills hen själv åker igen (#1159). */
  crashed?: Record<string, NonNullable<Skater['out']>>
  /** Sätts medan spelet är pausat. */
  frozen?: number
  finished?: boolean
  results?: { player: string, place: number, ms: number, amount: number }[]
}

/** Rörelsen som tar nissen förbi ett hinder i spåret. En snödriva går bara att åka runt, genom att byta spår. */
export const clears = (kind: Kind, move: Move) => kind === 'hole' ? move === 'jump' : kind !== 'drift' && move === 'duck'

export const skatingActive = (game: Game) => !!game.skating && !game.skating.finished

type Draw = (limit: number) => number
function shuffled<T>(list: T[], draw: Draw) {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = draw(i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!]
  }
  return out
}
// Hinder i alla fyra spåren på varje rad, så att inget spår är fritt. Varje rad har en av varje sort, och varje spår får
// en av varje sort under banan: lika svårt för alla, och bredvid snödrivan finns alltid ett spår att byta till.
function drawTrack(draw: Draw): Obstacle[] {
  const kinds = shuffled<Kind>(['line', 'hole', 'branch', 'drift'], draw)
  const shifts = shuffled([0, 1, 2, 3], draw)
  return PLACES.flatMap((at, row) => Array.from({ length: LANES }, (_, lane) => {
    const kind = kinds[(lane + shifts[row]!) % LANES]!
    // Tipspilen visar ett grannspår som finns.
    const side = lane === 0 || (lane < LANES - 1 && draw(2)) ? 'right' as const : 'left' as const
    return { at, lane, kind, ...kind === 'drift' && { side } }
  }))
}

const lineUp = (players: string[]): Record<string, Skater> => Object.fromEntries(players.map((p, i) => [p, { pos: 0, lane: START[i % LANES]!, since: 0, passed: 0, did: {} }]))

/**
 * Ett spel som sparades före spåren (#1077) saknar `did` och hindrens `lane` och kan inte räknas vidare (#1092).
 * Åkningen räknas då som avslutad, så att servern inte kraschar och startar om i en ring.
 */
export function restoreSkating(game: Game, draw: Draw = randomInt): Game {
  const { skating } = game
  if (!skating) return game
  if (skating.track.every(o => o.lane !== undefined) && Object.values(skating.skaters).every(s => s.did)) return game
  return { ...game, skating: { ...skating, finished: true, track: drawTrack(draw), skaters: lineUp(Object.keys(skating.skaters)), reach: skating.reach ?? {} } }
}

// Högst två åker samtidigt (ägaren 2027-01-01, #1398). Minst två heat, fler när man är många, och alla åker lika
// många gånger. Går det inte jämnt ut åker den sista ensam.
function schedule(players: string[]): string[][] {
  const queue = Array.from({ length: rides(players.length) }, () => players).flat()
  return Array.from({ length: Math.ceil(queue.length / HEAT) }, () => queue.splice(0, HEAT))
}

export function startSkating(game: Game, context: RoundContext): Game | undefined {
  const players = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  if (players.length < 2) return
  const heats = schedule(players)
  const skating: Skating = { round: 1, heats, start: context.now + FIRST_COUNTDOWN, track: drawTrack(context.draw ?? randomInt), skaters: lineUp(heats[0]!), totals: {}, reach: {} }
  return { ...game, ready: undefined, overrides: undefined, wait: undefined, skating }
}

const done = (skater: Skater) => skater.ms !== undefined || !!skater.out
/** Nästa rad hinder, eller målet. */
const target = (skater: Skater) => PLACES[skater.passed] ?? TRACK
const obstacle = (track: Obstacle[], skater: Skater) => track.find(o => o.at === PLACES[skater.passed] && o.lane === skater.lane)
const arrival = (skater: Skater) => skater.since + Math.max(0, target(skater) - skater.pos) * GLIDE
/** Var nissen är `rel` millisekunder efter start. Aldrig förbi ett hinder som inte är avgjort. */
const position = (skater: Skater, rel: number) =>
  done(skater) ? skater.pos : Math.min(target(skater), skater.pos + Math.max(0, rel - skater.since) / GLIDE)
/** Rörelsen som tar nissen förbi hindret i sitt spår, om den har gjorts i tid. */
function saving(next: Obstacle, skater: Skater) {
  const at = arrival(skater)
  return MOVES.find(move => clears(next.kind, move) && skater.did[move] !== undefined && skater.did[move]! >= at - EARLY && skater.did[move]! <= at + GRACE)
}

/** Allt som har hänt fram till `rel`: passerade hinder, kraschen eller målgången. */
function glide(track: Obstacle[], from: Skater, rel: number): Skater {
  let skater = from
  while (!done(skater)) {
    const next = obstacle(track, skater), at = arrival(skater)
    if (rel < at) break
    if (!next) return { ...skater, pos: TRACK, since: at, ms: at }
    const move = saving(next, skater)
    if (move) skater = { ...skater, pos: next.at, since: at, passed: skater.passed + 1, act: { move, at } }
    else if (rel >= at + GRACE) return { ...skater, pos: next.at, since: at, out: { kind: next.kind, ms: at } }
    else break
  }
  return skater
}

/** Nästa gång något händer med åkaren. */
function nextEvent(track: Obstacle[], skater: Skater) {
  if (done(skater)) return Infinity
  const next = obstacle(track, skater)
  return arrival(skater) + (next && !saving(next, skater) ? GRACE : 0)
}
/** När en omgång där alla är klara får sluta: direkt, eller en stund efter den sista kraschen. */
const settled = (skaters: Skater[]) => Math.max(0, ...skaters.flatMap(s => s.out ? [s.out.ms + LINGER] : []))

/** När servern själv ska agera: då omgången börjar, då något händer på banan och vid tidsgränsen. */
export function skatingCloses(skating: Skating): number {
  if (skating.finished || skating.frozen !== undefined) return Infinity
  if (!skating.running) return skating.start
  const skaters = Object.values(skating.skaters)
  const fallen = settled(skaters.filter(done))
  // Ett fall ska ha hunnit synas även när någon annan i heatet är frånkopplad och inte väntas in.
  const next = skaters.every(done) ? fallen
    : Math.min(...skaters.map(s => nextEvent(skating.track, s)), fallen > (skating.checked ?? 0) ? fallen : Infinity)
  return skating.start + Math.min(ROUND_LIMIT, next)
}

function advance(skating: Skating, from: Skater, move: Move, at: number): Skater | undefined {
  const rel = at - skating.start
  if (rel < 0) return
  let skater = glide(skating.track, from, rel)
  if (done(skater)) return skater === from ? undefined : skater
  // Ett diagonalt skär (`sprint`) är samma skjuts, dubbelt så lång (#1159).
  const reach = move === 'sprint' ? 2 : 1
  if (move === 'sprint') move = 'push'
  if (move === 'push' && rel - (skater.pushed ?? -PUSH_GAP) >= PUSH_GAP) {
    // Skjutsen stannar en bit före nästa hinder, så att man hinner se det och göra något.
    const from = position(skater, rel), end = skater.passed < PLACES.length ? target(skater) - WARN / GLIDE : TRACK
    skater = { ...skater, pos: Math.max(from, Math.min(end, from + reach)), since: rel, pushed: rel }
  }
  // Byta spår får man när man vill, ett åt gången.
  const step = move === 'left' ? -1 : move === 'right' ? 1 : 0
  const lane = Math.min(LANES - 1, Math.max(0, skater.lane + step))
  return glide(skating.track, { ...skater, lane, did: { ...skater.did, [move]: rel }, act: { move, at: rel } }, rel)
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

// Alla anslutna i heatet är i mål eller ute, och ett fall har hunnit synas.
function over(game: Game, skating: Skating, context: RoundContext) {
  const rel = context.now - skating.start
  const all = Object.entries(skating.skaters)
  const here = all.filter(([p]) => !game.left.includes(p) && context.online.includes(p))
  const ready = here.length && here.every(([, s]) => done(s)) ? here : all.every(([, s]) => done(s)) ? all : undefined
  return rel >= 0 && !!ready && rel >= settled(ready.map(([, s]) => s))
}

export function timeoutSkating(game: Game, context: RoundContext): Game | undefined {
  let skating = game.skating!
  if (skatingCloses(skating) > context.now) return
  const rel = context.now - skating.start
  skating = { ...skating, running: true, checked: rel, skaters: Object.fromEntries(Object.entries(skating.skaters).map(([p, s]) => [p, glide(skating.track, s, rel)])) }
  return rel >= ROUND_LIMIT || over(game, skating, context) ? endRound(game, skating, context) : { ...game, skating }
}

/** Paus stoppar klockan. Den som har lämnat tas bort, och omgången slutar när alla anslutna är i mål. */
export function syncSkating(game: Game, context: RoundContext): Game {
  let skating = game.skating
  if (!skating || skating.finished) return game
  if (game.paused) return skating.frozen === undefined ? { ...game, skating: { ...skating, frozen: context.now } } : game
  if (skating.frozen !== undefined) skating = { ...skating, start: skating.start + context.now - skating.frozen, frozen: undefined }
  if (over(game, skating, context)) return endRound(game, skating, context)
  return skating === game.skating ? game : { ...game, skating }
}

function endRound(game: Game, skating: Skating, context: RoundContext): Game {
  const players = [...new Set(skating.heats.flat())].filter(p => !game.left.includes(p))
  const raced = players.filter(p => skating.skaters[p])
  const totals = { ...skating.totals }
  const reach = { ...skating.reach }
  const points = { ...skating.points }
  for (const p of raced) {
    totals[p] = (totals[p] ?? 0) + (skating.skaters[p]!.ms ?? ROUND_LIMIT)
    reach[p] = (reach[p] ?? 0) + skating.skaters[p]!.pos
    const { ms } = skating.skaters[p]!
    points[p] = (points[p] ?? 0) + (ms === undefined ? 0 : timePoints(ms, ROUND_LIMIT))
  }
  const crashed = { ...skating.crashed }
  for (const p of raced) {
    if (skating.skaters[p]!.out) crashed[p] = skating.skaters[p]!.out
    else delete crashed[p]
  }
  if (skating.round < skating.heats.length) {
    const round = skating.round + 1
    const next = skating.heats[round - 1]!.filter(p => !game.left.includes(p))
    return { ...game, skating: { ...skating, round, start: context.now + COUNTDOWN, running: undefined, track: drawTrack(context.draw ?? randomInt), skaters: lineUp(next), totals, reach, points, crashed, checked: undefined } }
  }
  // Flest poäng vinner. Vid lika går kortast sammanlagd tid före, sedan längst sträcka.
  // Snittet av de omgångar man åkte, så att antalet heat inte ger fler poäng (#1242).
  const score = (p: string) => average(points[p] ?? 0, skating.heats.filter(heat => heat.includes(p)).length)
  const order = [...players].sort((a, b) => score(b) - score(a) || totals[a]! - totals[b]! || reach[b]! - reach[a]!)
  const results = order.map((player, index) => ({ player, place: index + 1, ms: totals[player]!, amount: score(player) }))
  const coins = { ...game.coins }
  for (const { player, amount } of results) if (amount) coins[player] = (coins[player] ?? 0) + amount
  return { ...game, coins, skating: { ...skating, totals, reach, points, finished: true, results } }
}

export const skipSkating = (game: Game): Game => ({ ...game, skating: { ...game.skating!, finished: true } })

export function skatingView(game: Game, skating: Skating, player: string | undefined, now: number): NonNullable<GameView['skating']> {
  const seat = (name: string) => game.players.indexOf(name) + 1
  const at = skating.frozen ?? now
  const stage = skating.finished ? 'done' : at >= skating.start ? 'racing' : 'countdown'
  const rel = at - skating.start
  const state = (name: string, from: Skater) => {
    const skater = glide(skating.track, from, rel)
    return {
      seat: seat(name), pos: Math.round(position(skater, rel) * 100) / 100, lane: skater.lane, stop: target(skater),
      ...skater.act && { act: skater.act }, ...skater.ms !== undefined && { ms: skater.ms }, ...skater.out && { out: skater.out }
    }
  }
  const own = (name: string, from: Skater) => {
    const skater = glide(skating.track, from, rel)
    const next = done(skater) || stage !== 'racing' ? undefined : obstacle(skating.track, skater)
    return { ...state(name, from), ...next && { ahead: { kind: next.kind, ...next.side && { side: next.side }, in: Math.max(0, arrival(skater) - rel) } } }
  }
  const mine = player === undefined ? undefined : skating.skaters[player]
  const next = player === undefined ? -1 : skating.heats.findIndex((heat, i) => i >= skating.round - 1 && heat.includes(player))
  return {
    stage, round: skating.round, rounds: skating.heats.length, length: TRACK, glide: GLIDE,
    // Spelarens nästa omgång, också den som åker nu.
    ...next >= 0 && { turn: next + 1 },
    remaining: Math.max(0, (stage === 'countdown' ? skating.start : skating.start + ROUND_LIMIT) - at),
    // Banan och de andra visas på TV:n.
    track: player === undefined ? skating.track : [],
    racers: player === undefined ? Object.entries(skating.skaters).filter(([p]) => !game.left.includes(p)).map(([p, skater]) => state(p, skater)) : [],
    ...player === undefined && skating.results && { results: skating.results.map(r => ({ seat: seat(r.player), place: r.place, ms: r.ms, amount: r.amount })) },
    ...mine && { me: own(player!, mine) },
    ...!mine && player !== undefined && !skating.finished && skating.crashed?.[player] && { fallen: skating.crashed[player] }
  }
}
