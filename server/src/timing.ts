import type { GameView } from '@tomteland/shared'
import type { Game, RoundContext } from './engine.js'

// Gissa tiden (#513): alla startar tillsammans och trycker på Stopp när de tror att två minuter har gått.
// Reglerna står i docs/specs/minispel/tvaminuterskanslan.md. Tiderna lämnar aldrig servern här.
/** `total` är omgångarnas avvikelser summerade, `never` den som var sen i varje omgång (#1011). */
export type Result = { player: string, time: number, place: number, amount: number, total?: number, late?: true, never?: true, shared?: true }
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
  /** Omspelet för dem som delade första plats (#633). `previous` är de andra raderna från tidigare omgångar, `pot` är det de delade. */
  replay?: { previous: Result[], pot: number }
  /** Medan omspelet väntar på Redo (#633): de delade ettorna som har tryckt. Klockan startar först när alla berörda har tryckt. */
  redo?: string[]
  /** Omgången som spelas eller väntar (#1011). Omspelet och finalens utslag är en enda omgång, utan nummer. */
  round?: number
  /** Avvikelserna från målet hittills, summerade per spelare. */
  totals?: Record<string, number>
  /** De som har stoppat i tid i någon tidigare omgång. */
  inTime?: string[]
  /** Utslaget i finalen (#852): kortare, utan pott, bara för dem som ligger lika. */
  utslag?: true
}

const COUNTDOWN = 10000
const LIMIT = 6 * 60000
const TARGET = 120000
const SHOW = 5000
const POT = 50
const ROUNDS = 6
// Mellansteget (tider, vinnare, platser) visas i två steg innan omspelets nedräkning börjar (beslut 2026-12-25, #633).
const INTERMISSION = 2 * SHOW
// Utslaget är ett kraftigt förkortat spel, högst 60 sekunder (#852).
const rules = (timing: Timing) => timing.utslag ? { target: TARGET / 4, limit: 60000 } : { target: TARGET, limit: LIMIT }

/** Nytt utslag i finalen. Det väntar på Redo från alla som ska spela. */
export function startUtslag(game: Game, participants: string[], now: number): Game {
  const timing: Timing = { participants, start: now, running: false, stops: [], finished: false, ends: now - INTERMISSION, redo: [], replay: { pot: 0, previous: [] }, utslag: true }
  return { ...game, timing }
}

export const timingActive = (game: Game) => !!game.timing && !game.timing.finished

export function startTiming(game: Game, context: RoundContext): Game | undefined {
  const participants = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  if (!game.phase.startsWith('round-') || participants.length < 2) return
  const timing = { participants, start: context.now + COUNTDOWN, running: false, stops: [], finished: false, round: 1 }
  return { ...game, ready: undefined, overrides: undefined, wait: undefined, timing }
}

/** När Redo öppnar efter mellansteget. Servern skickar då en ny vy. */
export const redoOpens = (timing: Timing) => timing.redo && !timing.finished ? timing.ends! + INTERMISSION : Infinity

/** När servern själv ska agera: då klockan startar och vid tidsgränsen. */
export function timingCloses(timing: Timing): number {
  return timing.finished || timing.redo ? Infinity : timing.running ? timing.start + rules(timing).limit : timing.start
}

// Omspelet och nästa omgång startar när alla berörda har tryckt Redo, med en nedräkning från då.
function startReplay(timing: Timing, now: number): Timing {
  return { ...timing, redo: undefined, start: now + COUNTDOWN }
}

const everyoneRedo = (timing: Timing) => !!timing.redo && timing.participants.every(p => timing.redo!.includes(p))

// Redo (#633) går att trycka först när mellansteget är slut (beslut 2026-12-25).
export function redoTiming(game: Game, player: string, context: RoundContext): Game | undefined {
  const { timing } = game
  if (!timing?.redo || timing.finished || context.now < timing.ends! + INTERMISSION || !timing.participants.includes(player)
    || timing.redo.includes(player)) return
  const next = { ...timing, redo: [...timing.redo, player] }
  return { ...game, timing: everyoneRedo(next) ? startReplay(next, context.now) : next }
}

export function stopTiming(game: Game, player: string, context: RoundContext): Game | undefined {
  const { timing } = game
  if (!timing || timing.finished || timing.redo || context.now < timing.start || !timing.participants.includes(player)
    || timing.stops.some(stop => stop.player === player)) return
  if (context.now >= timing.start + rules(timing).limit) return expire(game, timing)
  return { ...game, timing: { ...timing, running: true, stops: [...timing.stops, { player, at: context.now }] } }
}

export function timeoutTiming(game: Game, context: RoundContext): Game | undefined {
  const timing = game.timing!
  if (timingCloses(timing) > context.now) return
  return context.now >= timing.start + rules(timing).limit ? expire(game, timing) : { ...game, timing: { ...timing, running: true } }
}

// Gränsen är passerad: de som är kvar stoppas och hamnar sist.
function expire(game: Game, timing: Timing): Game {
  const missing = timing.participants.filter(p => !timing.stops.some(stop => stop.player === p))
  const late = missing.map(player => ({ player, at: timing.start + rules(timing).limit, late: true as const }))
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

const distance = (timing: Timing, stop: { at: number }) => Math.abs(stop.at - timing.start - rules(timing).target)

// Avvikelsen så här långt, med tidigare omgångars (#1011). Den sena räknas med hela avståndet till gränsen.
const total = (timing: Timing, stop: { player: string, at: number }) => (timing.totals?.[stop.player] ?? 0) + distance(timing, stop)

// Närmast två minuter först, över alla omgångar. Lika avstånd delar plats och andelarna lika. Den som aldrig stoppade i tid får 0 och hamnar sist.
function results(timing: Timing, pot: number): Result[] {
  const never = (stop: Timing['stops'][number]) => !!stop.late && !timing.inTime?.includes(stop.player)
  const inTime = timing.stops.filter(stop => !never(stop))
  const ordered = [...inTime].sort((a, b) => total(timing, a) - total(timing, b))
  const prize = prizes(pot, inTime.length)
  const placed = new Map<string, { place: number, amount: number, shared?: true }>()
  for (let from = 0; from < ordered.length;) {
    let to = from
    while (to < ordered.length && total(timing, ordered[to]) === total(timing, ordered[from])) to++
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
    return { player: stop.player, time: stop.at - timing.start, ...won, ...timing.totals && { total: total(timing, stop) }, ...stop.late && { late: true as const }, ...never(stop) && { never: true as const } }
  })
}

// Mellan omgångarna (#1011): bara tiderna, ingen placering och inga tomtepengar. Nästa omgång väntar på Redo från alla.
function nextRound(timing: Timing, now: number): Timing {
  const totals = Object.fromEntries(timing.stops.map(stop => [stop.player, total(timing, stop)]))
  const inTime = [...new Set([...timing.inTime ?? [], ...timing.stops.filter(stop => !stop.late).map(stop => stop.player)])]
  const times = timing.stops.map(stop => ({ player: stop.player, time: stop.at - timing.start, place: 0, amount: 0, ...stop.late && { late: true as const } }))
  return { participants: timing.participants, start: now + INTERMISSION, running: false, stops: [], finished: false, ends: now, results: times, redo: [], round: timing.round! + 1, totals, inTime }
}

/** Gör spelet klart: beräknar utfallet en gång. Delar två eller fler första plats, startar omspelet för dem (en chans var, upprepas tills en vinnare finns). Frånkopplade har redan lämnat listan. */
export function finishTiming(timing: Timing, now: number): Timing {
  // En ensam kvar spelar inte fler omgångar.
  if (timing.round && timing.round < ROUNDS && timing.participants.length > 1) return nextRound(timing, now)
  const outcome = results(timing, timing.replay?.pot ?? POT * timing.participants.length)
  const tied = outcome.filter(row => row.place === 1 && !row.never).map(row => row.player)
  if (tied.length >= 2) {
    // Mellansteget visas med utfallet först. Sedan väntar omspelet på Redo från de delade ettorna. Starttiden sätts när alla har tryckt.
    const pot = outcome.filter(row => tied.includes(row.player)).reduce((total, row) => total + row.amount, 0)
    const previous = [...timing.replay?.previous ?? [], ...outcome.filter(row => !tied.includes(row.player))]
    return { participants: tied, start: now + INTERMISSION, running: false, stops: [], finished: false, ends: now, results: outcome, replay: { pot, previous }, redo: [], ...timing.utslag && { utslag: true } }
  }
  return { ...timing, redo: undefined, finished: true, ends: now, results: timing.replay ? [...outcome, ...timing.replay.previous] : outcome }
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
  const redo = timing.redo?.filter(p => participants.includes(p))
  const next = { ...timing, participants, stops, ...redo && { redo } }
  if (stops.length === participants.length) return { ...game, timing: finishTiming(next, now ?? fallback) }
  // Den som lämnar räknas inte med: när de andra har tryckt Redo startar omspelet.
  return { ...game, timing: everyoneRedo(next) ? startReplay(next, now ?? timing.ends!) : next }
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
    ...result.total !== undefined && { total: result.total },
    ...result.late && { late: true as const },
    ...result.shared && { shared: true as const },
    ...result.place === 1 && !result.never && { winner: true as const }
  }))
  // Mellan omgångarna visas bara tiderna: inga steg, ingen vinnare.
  if (timing.redo && !timing.replay) return { step: 0, results: timing.results!.map(({ player, time, late }) => ({ seat: game.players.indexOf(player) + 1, time, ...late && { late } })) }
  return { step, ...step < 2 && { next: (step + 1) * SHOW - elapsed }, results }
}

export function timingView(game: Game, timing: Timing, player: string | undefined, now: number): NonNullable<GameView['timing']> {
  const mine = timing.stops.find(stop => stop.player === player)
  const open = now >= redoOpens(timing)
  // Beskedet om gränsen står kvar tills nästa omgång börjar.
  const late = !!mine?.late || !!timing.redo && !timing.replay && !!timing.results?.some(row => row.player === player && row.late)
  const stage = timing.finished ? 'done' : timing.redo ? 'ready' : timing.running ? 'running' : 'countdown'
  return {
    stage,
    ...timing.round && { round: timing.round, rounds: ROUNDS },
    ...stage === 'countdown' && { countdown: Math.max(0, timing.start - now) },
    ...timing.redo && { redo: { missing: timing.participants.filter(p => !timing.redo!.includes(p)).map(p => game.players.indexOf(p) + 1), open } },
    stopped: timing.stops.map(stop => game.players.indexOf(stop.player) + 1),
    // Under omspelet, när klockan går, visas inte första omgångens utfall. Det är bara mellansteget före nedräkningen.
    // Förra omgångens tider visas bara medan nästa väntar på Redo.
    ...timing.results && (timing.finished || timing.redo || timing.replay && !timing.running) && { reveal: reveal(game, timing, now) },
    ...timing.replay && !timing.finished && { replay: true as const },
    ...timing.utslag && { utslag: true as const },
    ...player !== undefined && timing.participants.includes(player) && { me: { stopped: !!mine, ...late && { late: true }, ...open && !timing.redo?.includes(player) && { redo: true as const } } }
  }
}

/** Manuset för nissrösten (#929): instruktionen på TV:n och beskedet till den som passerat gränsen. */
export const timingManuscript = (): Record<string, string> => ({
  'gissa-tiden-tv': 'Vänd mobilen med baksidan uppåt. Tryck på stopp när du tror att två minuter har gått.',
  'gissa-tiden-tv-utslag': 'Vänd mobilen med baksidan uppåt. Tryck på stopp när du tror att trettio sekunder har gått.',
  'gissa-tiden-sen': 'Oj, gränsen är passerad! Det här med tidsuppfattning kanske inte är din starkaste sida.'
})
