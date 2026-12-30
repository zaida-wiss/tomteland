// Paketet som sprängs (#1014, docs/specs/minispel/paketet.md). Ett paket går runt tills det smäller, i tre omgångar.
// Tiden till smällen lottas på servern och lämnar den aldrig.
import { randomInt } from 'node:crypto'
import type { GameView } from '@tomteland/shared'
import type { Game, RoundContext } from './engine.js'
import { parcelPoints } from './timePoints.js'

export const ROUNDS = 3
/** Så länge smällen visas innan nästa omgång börjar. */
export const BOOM_TIME = 8000
const SHORTEST = 5000
const LONGEST = 120_000

type Draw = (size: number) => number

export interface Parcel {
  /** De spelande, i den ordning de står på TV:n. */
  players: string[]
  round: number
  holder: string
  /** När den som håller fick paketet. */
  since: number
  bangAt: number
  stage: 'playing' | 'boom' | 'done'
  /** Millisekunder per spelare med paketet i den här omgången. */
  held: Record<string, number>
  /** De som har hållit paketet (#1288). Saknas i spel som sparades före. */
  had?: string[]
  /** Poäng från avslutade omgångar. */
  totals: Record<string, number>
  /** När smällen har visats färdigt. */
  until?: number
  /** När spelet pausades. Klockan står då stilla. */
  frozen?: number
}

const fuse = (now: number, draw: Draw) => now + SHORTEST + draw(LONGEST - SHORTEST + 1)

export function startParcel(players: string[], now: number, draw: Draw = randomInt): Parcel {
  return { players, round: 1, holder: players[0], since: now, bangAt: fuse(now, draw), stage: 'playing', held: {}, totals: {}, had: [players[0]!] }
}

export const parcelActive = (game: Game) => !!game.parcel && game.parcel.stage !== 'done'

export const parcelCloses = (parcel: Parcel) => parcel.stage === 'playing' ? parcel.bangAt : parcel.stage === 'boom' ? parcel.until! : Infinity

export function startParcelGame(game: Game, context: RoundContext): Game | undefined {
  const players = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  if (players.length < 2) return
  return { ...game, ready: undefined, overrides: undefined, wait: undefined, parcel: startParcel(players, context.now) }
}

// Nästa i ordningen som är med och ansluten. Finns ingen ligger paketet kvar.
function after(game: Game, parcel: Parcel, online: string[]): string {
  const from = game.players.indexOf(parcel.holder)
  const order = [...game.players.slice(from + 1), ...game.players.slice(0, from)]
  return order.find(p => parcel.players.includes(p) && online.includes(p)) ?? parcel.holder
}

const holds = (parcel: Parcel, player: string) => [...new Set([...parcel.had ?? [], player])]
// De anslutna som inte har hållit paketet än (#1288).
const never = (parcel: Parcel, online: string[]) => parcel.had ? parcel.players.filter(p => online.includes(p) && !parcel.had!.includes(p)) : []

// Poäng: en per hel sekund.
const msOf = (parcel: Parcel, player: string, now: number) => (parcel.held[player] ?? 0) +
  (parcel.stage === 'playing' && player === parcel.holder ? Math.max(0, Math.min(now, parcel.bangAt) - parcel.since) : 0)

function move(parcel: Parcel, holder: string, now: number): Parcel {
  return { ...parcel, had: holds(parcel, holder), held: { ...parcel.held, [parcel.holder]: msOf(parcel, parcel.holder, now) }, holder, since: now }
}

export function passParcel(game: Game, player: string, context: RoundContext): Game | undefined {
  const parcel = game.parcel
  if (game.paused || parcel?.stage !== 'playing' || parcel.holder !== player || context.now >= parcel.bangAt) return
  const next = after(game, parcel, context.online)
  return next === player ? undefined : { ...game, parcel: move(parcel, next, context.now) }
}

// Den som paketet smäller för får inget för omgången. De andra behåller sina poäng.
function explode(parcel: Parcel, now: number): Parcel {
  const held = { ...parcel.held, [parcel.holder]: msOf(parcel, parcel.holder, now) }
  const totals = { ...parcel.totals }
  for (const player of parcel.players) {
    if (player !== parcel.holder) totals[player] = (totals[player] ?? 0) + Math.floor((held[player] ?? 0) / 1000)
  }
  return { ...parcel, stage: 'boom', held, totals, until: now + BOOM_TIME }
}

// Flest sekunder ger 80 tomtepengar, de andra i förhållande till det, så att spelet väger som de andra (#1242).
function finish(game: Game, parcel: Parcel): Game {
  const coins = { ...game.coins }
  const best = Math.max(0, ...parcel.players.map(p => parcel.totals[p] ?? 0))
  for (const player of parcel.players) {
    const points = parcelPoints(parcel.totals[player] ?? 0, best)
    if (points) coins[player] = (coins[player] ?? 0) + points
  }
  return { ...game, coins, parcel: { ...parcel, stage: 'done', held: {}, frozen: undefined } }
}

export function timeoutParcel(game: Game, context: RoundContext): Game | undefined {
  const parcel = game.parcel!
  if (game.paused || parcelCloses(parcel) > context.now) return
  if (parcel.stage === 'playing') return { ...game, parcel: explode(parcel, context.now) }
  // Tre omgångar, och fler så länge någon inte har hållit paketet (#1288).
  const waiting = never(parcel, context.online)
  if (parcel.round >= ROUNDS && !waiting.length) return finish(game, parcel)
  // Nästa omgång börjar efter den som smällde, hos en som inte har haft paketet om någon sådan finns.
  const holder = waiting.length ? after(game, { ...parcel, players: waiting }, context.online) : after(game, parcel, context.online)
  return { ...game, parcel: { ...parcel, round: parcel.round + 1, holder, had: holds(parcel, holder), since: context.now,
    bangAt: fuse(context.now, randomInt), stage: 'playing', held: {}, until: undefined } }
}

/** TV:ns Hoppa över: poängen från avslutade omgångar delas ut. */
export const skipParcel = (game: Game): Game => finish(game, game.parcel!)

/** Efter varje kommando: tar bort den som har lämnat, stannar klockan under paus och flyttar paketet från en frånkopplad. */
export function syncParcel(game: Game, context: RoundContext): Game {
  let parcel = game.parcel
  if (!parcel || parcel.stage === 'done') return game
  if (game.paused) return parcel.frozen === undefined ? { ...game, parcel: { ...parcel, frozen: context.now } } : game
  if (parcel.frozen !== undefined) {
    const stopped = context.now - parcel.frozen
    parcel = { ...parcel, since: parcel.since + stopped, bangAt: parcel.bangAt + stopped, ...parcel.until && { until: parcel.until + stopped }, frozen: undefined }
  }
  const staying = parcel.players.filter(p => !game.left.includes(p))
  const gone = !staying.includes(parcel.holder) || !context.online.includes(parcel.holder)
  if (parcel.stage === 'playing' && gone) {
    const next = after(game, { ...parcel, players: staying }, context.online)
    if (next !== parcel.holder) parcel = move(parcel, next, context.now)
  }
  if (staying.length !== parcel.players.length) parcel = { ...parcel, players: staying }
  if (staying.length < 2) return finish(game, parcel)
  return parcel === game.parcel ? game : { ...game, parcel }
}

/** TV och mobil ser vem som håller och poängen, aldrig när det smäller. Spelare anges med platsnummer. */
export function parcelView(game: Game, parcel: Parcel, player: string | undefined, now: number): NonNullable<GameView['parcel']> {
  const clock = parcel.frozen ?? now
  const exploded = (p: string) => parcel.stage === 'boom' && p === parcel.holder
  return {
    round: parcel.round,
    rounds: Math.max(ROUNDS, parcel.round),
    stage: parcel.stage,
    holder: game.players.indexOf(parcel.holder) + 1,
    ...player !== undefined && { mine: parcel.stage === 'playing' && player === parcel.holder },
    // Så att TV:n kan räkna sekunderna själv mellan uppdateringarna.
    ...parcel.stage === 'playing' && { ms: msOf(parcel, parcel.holder, clock) },
    players: parcel.players.filter(p => !game.left.includes(p)).map(p => ({
      seat: game.players.indexOf(p) + 1,
      points: parcel.stage === 'done' || exploded(p) ? 0 : Math.floor(msOf(parcel, p, clock) / 1000),
      total: parcel.totals[p] ?? 0,
      soot: exploded(p)
    }))
  }
}
