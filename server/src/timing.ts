import type { GameView } from '@tomteland/shared'
import type { Game, RoundContext } from './engine.js'

// Gissa tiden (#513): alla startar tillsammans och trycker på Stopp när de tror att två minuter har gått.
// Reglerna står i docs/specs/minispel/tvaminuterskanslan.md. Tiderna lämnar aldrig servern här.
export type Result = { player: string, time: number, place: number, amount: number, late?: true, shared?: true }
export type Timing = {
  participants: string[]
  /** När klockan börjar gå, efter nedräkningen. */
  start: number
  running: boolean
  /** I den ordning de stoppade. `late` är den som stoppades automatiskt. */
  stops: { player: string, at: number, late?: true }[]
  finished: boolean
  /** När alla har stoppat. Utfallet visas i steg från denna tid. */
  ends?: number
  /** Utfallet i stoppordning, med platser och tomtepengar. Betalas ut en gång när spelet blir klart. */
  results?: Result[]
  /** Omspelet för dem som delade första plats (#633). `previous` är de andra raderna från första omgången, `pot` är det de delade. */
  replay?: { previous: Result[], pot: number }
}

const COUNTDOWN = 10000
const LIMIT = 6 * 60000
const TARGET = 120000
const SHOW = 5000
const POT = 50
// Mellansteget (tider, vinnare, platser) visas i två steg innan omspelets nedräkning börjar (beslut 2026-12-25, #633).
const INTERMISSION = 2 * SHOW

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

// Andelar i bråk av potten för dem som är i tid. Två till fyra enligt tabellen, fem eller fler: plats 1 får hälften, resten linjärt.
function shares(count: number): number[] {
  if (count <= 0) return []
  if (count === 1) return [1]
  if (count === 2) return [0.6, 0.4]
  if (count === 3) return [0.5, 0.3, 0.2]
  if (count === 4) return [0.4, 0.3, 0.2, 0.1]
  const parts = (count * (count - 1)) / 2
  return [0.5, ...Array.from({ length: count - 1 }, (_, index) => 0.5 * (count - 1 - index) / parts)]
}

// Heltal för varje plats. Avrundningen hamnar hos vinnaren, så att hela potten delas ut.
function prizes(pot: number, count: number): number[] {
  const values = shares(count).map(share => Math.floor(pot * share + 1e-9))
  if (values.length) values[0] += pot - values.reduce((sum, value) => sum + value, 0)
  return values
}

const distance = (timing: Timing, stop: { at: number }) => Math.abs(stop.at - timing.start - TARGET)

// Närmast två minuter först. Lika avstånd delar plats och andelarna lika. Den som stoppades sent får 0 och hamnar sist.
function results(timing: Timing, pot: number): Result[] {
  const inTime = timing.stops.filter(stop => !stop.late)
  const ordered = [...inTime].sort((a, b) => distance(timing, a) - distance(timing, b))
  const prize = prizes(pot, inTime.length)
  const placed = new Map<string, { place: number, amount: number, shared?: true }>()
  for (let from = 0; from < ordered.length;) {
    let to = from
    while (to < ordered.length && distance(timing, ordered[to]) === distance(timing, ordered[from])) to++
    const sum = prize.slice(from, to).reduce((total, value) => total + value, 0)
    const each = Math.floor(sum / (to - from))
    for (const stop of ordered.slice(from, to)) placed.set(stop.player, { place: from + 1, amount: each, ...to - from > 1 && { shared: true as const } })
    from = to
  }
  const winner = ordered[0] && placed.get(ordered[0].player)!
  if (winner) winner.amount += prize.reduce((total, value) => total + value, 0) - [...placed.values()].reduce((total, row) => total + row.amount, 0)
  let last = inTime.length
  return timing.stops.map(stop => {
    const won = placed.get(stop.player) ?? { place: ++last, amount: 0 }
    return { player: stop.player, time: stop.at - timing.start, ...won, ...stop.late && { late: true as const } }
  })
}

/** Gör spelet klart: beräknar utfallet en gång. Delar tre eller fler första plats, startar omspelet för dem (en chans var). Frånkopplade har redan lämnat listan. */
export function finishTiming(timing: Timing, now: number): Timing {
  const outcome = results(timing, timing.replay?.pot ?? POT * timing.participants.length)
  const tied = timing.replay ? [] : outcome.filter(row => row.place === 1 && !row.late).map(row => row.player)
  if (tied.length >= 3) {
    // Mellansteget visas med utfallet först, sedan startar omspelets nedräkning.
    const pot = outcome.filter(row => tied.includes(row.player)).reduce((total, row) => total + row.amount, 0)
    return { participants: tied, start: now + INTERMISSION + COUNTDOWN, running: false, stops: [], finished: false, ends: now, results: outcome, replay: { pot, previous: outcome.filter(row => !tied.includes(row.player)) } }
  }
  return { ...timing, finished: true, ends: now, results: timing.replay ? [...outcome, ...timing.replay.previous] : outcome }
}

/** Tar bort den som har lämnat och avslutar när ingen är kvar att vänta på. Frånkopplade väntas in. */
export function syncTiming(game: Game, now: number | undefined): Game {
  const { timing } = game
  if (!timing) return game
  // Överhoppade spel och spel som var klara innan utfallet fanns får inget utfall i efterhand.
  if (timing.finished) return game
  const fallback = timing.stops.at(-1)?.at ?? timing.start
  const participants = timing.participants.filter(p => !game.left.includes(p))
  const stops = timing.stops.filter(stop => participants.includes(stop.player))
  const next = { ...timing, participants, stops }
  return { ...game, timing: stops.length === participants.length ? finishTiming(next, now ?? fallback) : next }
}

/** Betalar ut tomtepengarna när spelet blir klart, en gång. */
export function payTiming(before: Game, after: Game): Game {
  if (before.timing?.finished || !after.timing?.finished || !after.timing.results) return after
  const coins = { ...after.coins }
  for (const { player, amount } of after.timing.results) if (amount > 0) coins[player] = (coins[player] ?? 0) + amount
  return { ...after, coins }
}

function reveal(game: Game, timing: Timing, now: number): NonNullable<NonNullable<GameView['timing']>['reveal']> {
  const elapsed = Math.max(0, now - timing.ends!)
  const step = elapsed < SHOW ? 0 : elapsed < 2 * SHOW ? 1 : 2
  // Allt utfall skickas direkt, i stoppordning. Skärmen visar vinnaren och platserna först när respektive steg är nått.
  const results = timing.results!.map(result => ({
    seat: game.players.indexOf(result.player) + 1,
    time: result.time,
    place: result.place,
    amount: result.amount,
    ...result.late && { late: true as const },
    ...result.shared && { shared: true as const },
    ...result.place === 1 && !result.late && { winner: true as const }
  }))
  return { step, ...step < 2 && { next: (step + 1) * SHOW - elapsed }, results }
}

export function timingView(game: Game, timing: Timing, player: string | undefined, now: number): NonNullable<GameView['timing']> {
  const mine = timing.stops.find(stop => stop.player === player)
  const stage = timing.finished ? 'done' : timing.running ? 'running' : 'countdown'
  return {
    stage,
    ...stage === 'countdown' && { countdown: Math.max(0, timing.start - now) },
    stopped: timing.stops.map(stop => game.players.indexOf(stop.player) + 1),
    // Under omspelet, när klockan går, visas inte första omgångens utfall. Det är bara mellansteget före nedräkningen.
    ...timing.results && (timing.finished || !timing.running) && { reveal: reveal(game, timing, now) },
    ...timing.replay && !timing.finished && { replay: true as const },
    ...player !== undefined && timing.participants.includes(player) && { me: { stopped: !!mine, ...mine?.late && { late: true } } }
  }
}
