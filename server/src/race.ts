import type { GameView } from '@tomteland/shared'
import type { Game, RoundContext } from './engine.js'
import { racePoints } from './timePoints.js'

// Skridskoloppet (#1107): raka vägen till mål, utan hinder. Mobilen skickar bara åt vilken sida spelaren lutar. Ett byte
// av sida är ett skär. Servern räknar var nisserna är. Reglerna står i docs/specs/minispel/skridskolopp.md.
export type Side = 'left' | 'right' | 'mid'
export const SIDES: Side[] = ['left', 'right', 'mid']
/** Varför mobilen inte känner igen några skär: rörelserna är för små, eller kameran ser inte spelaren. */
export type Trouble = 'small' | 'unseen'
export const TROUBLES: Trouble[] = ['small', 'unseen']
/** Först så långt in i heatet, så länge utan skär, och så tätt som tipsen får komma. */
export const TIP_AFTER = 6000
export const TIP_QUIET = 4000
export const TIP_GAP = 9000

/** Banans längd. */
export const LENGTH = 100
/** Så långt ett skär för en innan glidet har dött ut. Farten är alltså skärens takt gånger detta. */
export const STRIDE = 2.5
/** Hur fort glidet dör ut, millisekunder. */
export const TAU = 1200
/** Skär tätare än så räknas inte, så att skakningar inte vinner. */
export const MIN_GAP = 300
/** Så länge man kan luta åt ett håll innan nissen börjar åka dit. */
export const HOLD = 2000
/** Avdriften per millisekund. Kanten är 1 från mitten. */
export const DRIFT = .0004
/** Så mycket varje skär för nissen tillbaka mot mitten. */
export const PULL = .2
/** Så många åker samtidigt, högst. */
export const HEAT = 5
/** Färre spelare än så och var och en åker ensam. */
export const SOLO_UNDER = 6
/** Ägaren 2027-01-01 (#1396): 2,5 minuter att nå mål. */
export const ROUND_LIMIT = 150000
/** Man har redan ställt upp mobilen och övat före Redo (#1159), så första nedräkningen är lika kort som de andra. */
export const FIRST_COUNTDOWN = 8000
export const COUNTDOWN = 8000
/** Så länge ett heat där någon åkt ut ligger kvar, så att det hinner synas. */
export const LINGER = 3000

/** Tiderna räknas från heatets start. `pos`, `v` (banenheter per sekund) och `x` gäller vid `since`. */
export type Racer = {
  pos: number
  v: number
  x: number
  since: number
  side: Side
  /** Sedan när man lutar åt `side`. */
  held: number
  /** `fast`: skäret gav fart. `full`: det gav dubbel fart. */
  stride?: { side: 'left' | 'right', at: number, fast?: true, full?: true }
  /** Skären som gav fart. Ett diagonalt räknas som två (#1396). */
  strides?: number
  /** Senaste skäret som gav fart. */
  counted?: number
  trouble?: Trouble
  tipped?: true
  ms?: number
  out?: { ms: number }
}
type Run = { pos: number, strides?: number, ms?: number, out?: true, outMs?: number }
export type Race = {
  round: number
  /** Vilka som åker i varje heat. Alla åker en gång. */
  heats: string[][]
  start: number
  running?: true
  checked?: number
  /** Senaste tipset i heatet. */
  tip?: { player: string, cause: Trouble | 'still', at: number }
  racers: Record<string, Racer>
  /** Åken i de heat som är klara. */
  runs: Record<string, Run>
  frozen?: number
  finished?: boolean
  results?: { player: string, place: number, ms?: number, amount: number }[]
}

export const raceActive = (game: Game) => !!game.race && !game.race.finished

const direction = (side: Side) => side === 'left' ? -1 : side === 'right' ? 1 : 0
const done = (racer: Racer) => racer.ms !== undefined || !!racer.out
const lineUp = (players: string[]): Record<string, Racer> => Object.fromEntries(players.map(p => [p, { pos: 0, v: 0, x: 0, since: 0, side: 'mid', held: 0 }]))

const glideSpan = (v: number, ms: number) => v * TAU / 1000 * (1 - Math.exp(-ms / TAU))
/** När glidet når målet, om det räcker. */
const arrival = (racer: Racer) => {
  const share = (LENGTH - racer.pos) / (racer.v * TAU / 1000)
  return share < 1 ? racer.since - TAU * Math.log(1 - share) : Infinity
}
/** När avdriften når snödrivan. */
const edge = (racer: Racer) => {
  const dir = direction(racer.side)
  return dir ? Math.max(racer.since, racer.held + HOLD) + (1 - dir * racer.x) / DRIFT : Infinity
}
const drifted = (racer: Racer, rel: number) =>
  Math.max(-1, Math.min(1, racer.x + direction(racer.side) * DRIFT * Math.max(0, rel - Math.max(racer.since, racer.held + HOLD))))

/** Var nissen är `rel` millisekunder efter start: på väg, i mål eller i snödrivan. */
function glide(racer: Racer, rel: number): Racer {
  if (done(racer) || rel <= racer.since) return racer
  const goal = arrival(racer), out = edge(racer), at = Math.min(rel, goal, out)
  const span = at - racer.since
  const next = { ...racer, since: at, x: drifted(racer, at), v: racer.v * Math.exp(-span / TAU), pos: Math.min(LENGTH, racer.pos + glideSpan(racer.v, span)) }
  if (rel >= goal && goal <= out) return { ...next, pos: LENGTH, ms: goal }
  return rel >= out ? { ...next, x: Math.sign(next.x), out: { ms: out } } : next
}

/** Spelaren har börjat luta åt ett håll, eller ställt sig i mitten igen. */
function leanRacer(from: Racer, side: Side, rel: number, trouble?: Trouble, full?: boolean): Racer | undefined {
  if (rel < 0) return
  let racer = glide(from, rel)
  if (done(racer)) return racer === from ? undefined : racer
  // Den andra lemmen syntes strax efter den första (#1396): samma skär får sin andra hälft, en gång.
  if (full && side === racer.stride?.side && racer.stride.fast && !racer.stride.full) {
    return { ...racer, side, held: side === racer.side ? racer.held : racer.since, trouble, v: racer.v + STRIDE * 1000 / TAU,
      counted: racer.since, strides: (racer.strides ?? 0) + 1, stride: { ...racer.stride, full: true } }
  }
  if (side === racer.side) return trouble === racer.trouble ? undefined : { ...racer, trouble }
  racer = { ...racer, side, held: racer.since, trouble }
  if (side === 'mid' || side === racer.stride?.side) return racer
  const at = racer.since
  // För tätt efter förra bytet räknas inte, och då börjar väntan om: skakningar ger ingen fart alls.
  const fast = at - (racer.stride?.at ?? -MIN_GAP) >= MIN_GAP
  if (fast) {
    racer = { ...racer, strides: (racer.strides ?? 0) + (full ? 2 : 1), v: racer.v + STRIDE * (full ? 2 : 1) * 1000 / TAU, counted: at, x: racer.x - Math.sign(racer.x) * Math.min(PULL, Math.abs(racer.x)) }
  }
  return { ...racer, stride: { side, at, ...fast && { fast }, ...fast && full && { full } } }
}

const settled = (racers: Racer[]) => Math.max(0, ...racers.flatMap(r => r.out ? [r.out.ms + LINGER] : []))

/** När den som inte får fart ska få sitt tips: en gång per heat, och aldrig tätt inpå ett annat tips eller en avåkning. */
function nextTip(race: Race) {
  const racers = Object.entries(race.racers)
  const quiet = Math.max(TIP_AFTER, race.tip ? race.tip.at + TIP_GAP : 0, ...racers.flatMap(([, r]) => r.out ? [r.out.ms + TIP_GAP] : []))
  return racers.filter(([, r]) => !done(r) && !r.tipped)
    .map(([player, r]) => ({ player, cause: r.trouble ?? 'still' as const, at: Math.max(quiet, (r.counted ?? 0) + TIP_QUIET) }))
    .sort((a, b) => a.at - b.at)[0]
}

/** När servern själv ska agera: då heatet börjar, då någon når mål eller snödrivan och vid tidsgränsen. */
export function raceCloses(race: Race): number {
  if (race.finished || race.frozen !== undefined) return Infinity
  if (!race.running) return race.start
  const racers = Object.values(race.racers)
  const fallen = settled(racers)
  const next = racers.every(done) ? fallen
    : Math.min(...racers.map(r => done(r) ? Infinity : Math.min(arrival(r), edge(r))), fallen > (race.checked ?? 0) ? fallen : Infinity, nextTip(race)?.at ?? Infinity)
  return race.start + Math.ceil(Math.min(ROUND_LIMIT, next))
}

export function startRace(game: Game, context: RoundContext): Game | undefined {
  const queue = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  if (queue.length < 2) return
  // Under sex spelare åker man ensam i turordning (#1143). Fler delas i så få heat som går, och jämnstora.
  const count = queue.length < SOLO_UNDER ? queue.length : Math.ceil(queue.length / HEAT)
  const heats = Array.from({ length: count }, (_, i) => queue.splice(0, Math.ceil(queue.length / (count - i))))
  const race: Race = { round: 1, heats, start: context.now + FIRST_COUNTDOWN, racers: lineUp(heats[0]!), runs: {} }
  return { ...game, ready: undefined, overrides: undefined, wait: undefined, race }
}

/** Lutningar från mobilerna, samlade sedan förra gången. Inget resultat när ingen av dem räknas. */
export function leanRacers(game: Game, leans: { player: string, side: Side, trouble?: Trouble, full?: boolean, at: number }[]): Game | undefined {
  const { race } = game
  if (!race || race.finished || game.paused) return
  const racers = { ...race.racers }
  let changed = false
  for (const { player, side, trouble, full, at } of leans) {
    const racer = racers[player] && leanRacer(racers[player], side, at - race.start, trouble, full)
    if (racer) { racers[player] = racer; changed = true }
  }
  return changed ? { ...game, race: { ...race, running: true, racers } } : undefined
}

// Alla anslutna i heatet är i mål eller ute, och den sista avåkningen har hunnit synas.
function over(game: Game, race: Race, context: RoundContext) {
  const rel = context.now - race.start
  const all = Object.entries(race.racers)
  const here = all.filter(([p]) => !game.left.includes(p) && context.online.includes(p))
  const ready = here.length && here.every(([, r]) => done(r)) ? here : all.every(([, r]) => done(r)) ? all : undefined
  return rel >= 0 && !!ready && rel >= settled(ready.map(([, r]) => r))
}

export function timeoutRace(game: Game, context: RoundContext): Game | undefined {
  let race = game.race!
  if (raceCloses(race) > context.now) return
  const rel = context.now - race.start
  // Bara den som har nått mål eller snödrivan flyttas fram. De andras tillstånd står kvar till nästa skär.
  race = { ...race, running: true, checked: rel, racers: Object.fromEntries(Object.entries(race.racers).map(([p, r]) => {
    const next = glide(r, rel)
    return [p, done(next) || rel >= ROUND_LIMIT ? next : r]
  })) }
  const due = nextTip(race)
  if (due && due.at <= rel) race = { ...race, tip: { ...due, at: rel }, racers: { ...race.racers, [due.player]: { ...race.racers[due.player]!, tipped: true } } }
  return rel >= ROUND_LIMIT || over(game, race, context) ? endHeat(game, race, context) : { ...game, race }
}

/** Paus stoppar klockan. Den som har lämnat väntas inte in. */
export function syncRace(game: Game, context: RoundContext): Game {
  let race = game.race
  if (!race || race.finished) return game
  if (game.paused) return race.frozen === undefined ? { ...game, race: { ...race, frozen: context.now } } : game
  if (race.frozen !== undefined) race = { ...race, start: race.start + context.now - race.frozen, frozen: undefined }
  if (over(game, race, context)) return endHeat(game, race, context)
  return race === game.race ? game : { ...game, race }
}

function endHeat(game: Game, race: Race, context: RoundContext): Game {
  const runs = { ...race.runs }
  for (const [p, r] of Object.entries(race.racers)) runs[p] = { pos: r.pos, strides: r.strides ?? 0, ...r.ms !== undefined && { ms: r.ms }, ...r.out && { out: true as const, outMs: r.out.ms } }
  if (race.round < race.heats.length) {
    const round = race.round + 1
    const next = race.heats[round - 1]!.filter(p => !game.left.includes(p))
    return { ...game, race: { ...race, round, start: context.now + COUNTDOWN, running: undefined, checked: undefined, tip: undefined, racers: lineUp(next), runs } }
  }
  // I mål efter tid, sedan de som var kvar på banan, sist de som åkte ut. Skären ger poäng till alla, och tiden till den som kom i mål (#1396).
  const players = race.heats.flat().filter(p => !game.left.includes(p) && runs[p])
  const group = (run: Run) => run.ms !== undefined ? 0 : run.out ? 2 : 1
  const order = [...players].sort((a, b) => group(runs[a]!) - group(runs[b]!) || (runs[a]!.ms ?? 0) - (runs[b]!.ms ?? 0) || runs[b]!.pos - runs[a]!.pos)
  const results = order.map((player, i) => ({ player, place: i + 1, ...runs[player]!.ms !== undefined && { ms: runs[player]!.ms }, amount: racePoints(runs[player]!.strides ?? 0, runs[player]!.ms, ROUND_LIMIT) }))
  const coins = { ...game.coins }
  for (const { player, amount } of results) if (amount) coins[player] = (coins[player] ?? 0) + amount
  return { ...game, coins, race: { ...race, runs, finished: true, results } }
}

export const skipRace = (game: Game): Game => ({ ...game, race: { ...game.race!, finished: true } })

export function raceView(game: Game, race: Race, player: string | undefined, now: number): NonNullable<GameView['race']> {
  const seat = (name: string) => game.players.indexOf(name) + 1
  const at = race.frozen ?? now
  const stage = race.finished ? 'done' : at >= race.start ? 'racing' : 'countdown'
  const rel = at - race.start
  const state = (name: string, from: Racer) => {
    const r = glide(from, rel)
    return {
      seat: seat(name), pos: Math.round(r.pos * 100) / 100, v: r.v, x: Math.round(r.x * 1000) / 1000, side: r.side,
      // Så länge till innan avdriften börjar.
      ...r.side !== 'mid' && { driftIn: Math.max(0, r.held + HOLD - r.since) },
      ...r.ms !== undefined && { ms: r.ms }, ...r.out && { out: r.out }
    }
  }
  const mine = player === undefined ? undefined : race.racers[player]
  const turn = player === undefined ? -1 : race.heats.findIndex((heat, i) => i >= race.round - 1 && heat.includes(player))
  return {
    stage, round: race.round, rounds: race.heats.length, length: LENGTH, tau: TAU, drift: DRIFT,
    ...turn >= 0 && { turn: turn + 1 },
    remaining: Math.max(0, (stage === 'countdown' ? race.start : race.start + ROUND_LIMIT) - at),
    racers: player === undefined ? Object.entries(race.racers).filter(([p]) => !game.left.includes(p)).map(([p, r]) => state(p, r)) : [],
    ...player === undefined && race.results && { results: race.results.map(({ player: name, ...result }) => ({ seat: seat(name), ...result })) },
    ...mine && { me: state(player!, mine) },
    // Den som åkte i drivan får veta det tills loppet är slut (#1159).
    ...!mine && player !== undefined && !race.finished && race.runs[player]?.out && { fallen: { ms: race.runs[player].outMs ?? 0 } }
  }
}
