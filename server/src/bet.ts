// Säker på det? Muntligt (#534): reglerna för en utmaning. Spelet bestämmer paret, och klockan styrs av servern.
// Reglerna står i docs/specs/minispel/ska-vi-sla-vad.md. Vuxen- och barnversionen väljs av spelarens profil (#544).
// Satsningen på Ja eller Nej (#535) är öppen innan klockan startar. Från sju spelare görs utmaningen i lag (#537).
// Efter varje utmaning röstar de andra om den klarades, och majoriteten avgör (#1095).
import { randomInt } from 'node:crypto'
import type { GameView } from '@tomteland/shared'
import { betClip, ORAL_PAIRS } from './betChallenges.js'
import { stillsam } from './charades.js'
import type { Game, RoundContext } from './engine.js'
import { hacking } from './hacker.js'
import { challengeReward } from './timePoints.js'
import { turnsFor, waitedFirst, wanted } from './turns.js'

export const REWARD = 50
/** Sånger har ingen klocka. Efter två minuter utan Stopp är utmaningen inte klarad. */
export const SONG_LIMIT = 120000
/** Insatserna. Ingen annan summa går att satsa. */
export const STAKES = [5, 10, 20]
/** Från så många spelare görs utmaningen i lag. */
export const TEAMS_FROM = 7
/** Högst så många lag. */
export const MAX_TEAMS = 6
/** En omgång är en persons eller ett lags tur (#1011). */
export const ROUNDS = 6

export type Version = 'adult' | 'child'
export type Challenge = {
  text: string
  /** Null för sånger, som saknar klocka. */
  seconds: number | null
  /** Ska man göra något hela tiden: klarad när tiden tar slut, och knappen är Jag missade i stället för Stopp. */
  hold: boolean
}
export type Pair = Record<Version, Challenge>

export type Attempt = {
  version: Version
  seconds: number | null
  hold: boolean
  startedAt: number
  /** Satt när utmaningen är avgjord. Då betalas ingenting mer ut. */
  cleared?: boolean
  reward?: number
}

export type Event = { type: 'stop' | 'timeout' | 'missed', now: number }

/** Ett vad på om utmaningen klaras. Insatsen betalas ut eller förloras först när utmaningen är avgjord. */
export type Wager = { player: string, pick: 'yes' | 'no', amount: number }

/** Drar ett par som inte har kommit förut. Undefined när alla par har använts. */
export function drawPair(pairs: Pair[], used: number[], random: () => number): number | undefined {
  const free = pairs.map((_, index) => index).filter(index => !used.includes(index))
  if (free.length === 0) return undefined
  return free[Math.min(free.length - 1, Math.floor(random() * free.length))]
}

/** Avgör utmaningen en gång. Dubbeltryck och andra händelser efter avgörandet ger undefined. */
export function settle(attempt: Attempt, event: Event): Attempt | undefined {
  if (attempt.cleared !== undefined) return undefined
  const elapsed = event.now - attempt.startedAt
  const limit = attempt.seconds === null ? SONG_LIMIT : attempt.seconds * 1000
  const cleared = event.type === 'stop' ? elapsed < limit
    : event.type === 'timeout' ? attempt.hold && elapsed >= limit
      : false
  return { ...attempt, cleared, reward: cleared ? REWARD : 0 }
}

/** Hur länge resultatet visas innan turen går vidare. */
const RESULT_TIME = 6000
/** Så länge läser en vuxen sitt uppdrag innan klockan går igång av sig själv (#1262). */
const ADULT_WAIT = 10000
/** Ett barn startar själv. Trycker ingen går klockan igång efter en stund, så att spelet inte fastnar. */
const CHILD_WAIT = 30000
/** Ett tryck så här tätt efter starten är ett dubbeltryck på Starta, inte Stopp. */
const DOUBLE_TAP = 1000

export type Bet = {
  /** Turerna som är kvar, i ordning. Den första är på tur. I lag är det lagets ledare. */
  queue: string[]
  /** De som har haft sin tur. Saknas i spel som startats före detta. */
  shown?: string[]
  /** De som har valt barn, sparat vid start så att versionen inte beror på vem som är ansluten. */
  children: string[]
  /** Paren som har visats. Inget kommer två gånger. */
  used: number[]
  pair: number
  /** Satsningen (`betting`) är öppen innan klockan startar. */
  /** Efter utmaningen röstar de som tittade (`vote`). */
  stage: 'betting' | 'ready' | 'running' | 'vote' | 'result'
  /** Rösterna efter utmaningen: sant betyder klarad. Hur någon röstade visas aldrig. */
  votes?: Record<string, boolean>
  attempt?: Attempt
  /** Till när klockan går igång av sig själv, eller till när resultatet visas. Satsningen har ingen tidsgräns (#1013). */
  until?: number
  /** Satt under paus. */
  frozenAt?: number
  finished: boolean
  /** Satsningarna på den här utmaningen. Syns bara för spelaren själv tills den är avgjord. Saknas i spel som startats före detta. */
  wagers?: Wager[]
  /** När var och en senast lade pengar, så att ett dubbeltryck inte höjer (#1326). */
  stakedAt?: Record<string, number>
  /** De som har avstått på den här utmaningen. */
  passed?: string[]
  /** Var och en, eller varje lag, ska ha två turer (#1288). */
  twice?: true
  /** Lagen (#537), från sju spelare. Saknas när spelarna gör utmaningarna var för sig. */
  groups?: string[][]
}

export const betActive = (game: Game) => !!game.bet && !game.bet.finished

const draw = (used: number[]) => drawPair(ORAL_PAIRS, used, () => randomInt(1_000_000) / 1_000_000)

// Ger den första i kön ett nytt par. Utan någon kvar, eller utan oanvända par, är spelet slut.
function turn(bet: Bet, queue: string[]): Bet {
  const rest = { queue, shown: bet.shown, children: bet.children, used: bet.used, pair: bet.pair, wagers: [], passed: [], groups: bet.groups, ...bet.twice && { twice: bet.twice } }
  const pair = queue.length ? draw(bet.used) : undefined
  return pair === undefined ? { ...rest, stage: 'result', finished: true }
    : { ...rest, pair, used: [...bet.used, pair], stage: 'betting', finished: false }
}

// Shuffles the players and splits them into at most MAX_TEAMS teams whose sizes differ by at most one.
function teamsOf(players: string[]): string[][] {
  const shuffled = [...players]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!]
  }
  const count = Math.min(MAX_TEAMS, shuffled.length)
  const groups: string[][] = Array.from({ length: count }, () => [])
  shuffled.forEach((player, index) => groups[index % count]!.push(player))
  return groups
}

/** Laget som spelaren tillhör i utmaningen. Utan lag är man ensam i sin grupp. */
const groupOf = (bet: Bet, player: string) => bet.groups?.find(group => group.includes(player)) ?? [player]

const acted = (bet: Bet, player: string) => (bet.passed ?? []).includes(player) || (bet.wagers ?? []).some(wager => wager.player === player)

/** De som får satsa: anslutna, inte med i laget som gör utmaningen, och inte redan satsat eller avstått. */
function eligible(game: Game, bet: Bet, online: string[]) {
  const group = groupOf(bet, bet.queue[0]!)
  return game.players.filter(p => !game.left.includes(p) && !hacking(game, p) && !group.includes(p) && online.includes(p) && !acted(bet, p))
}

// Fyller på `queue` med `count` turer: den som har haft minst, i fast ordning. Från fyra går de extra
// turerna först till dem som gärna står i centrum, som i julcharaderna.
function fill(game: Game, actors: string[], queue: string[], shown: string[], count: number, groups?: string[][], guaranteed = 1): string[] {
  const turns = [...queue]
  const times = (actor: string) => {
    const group = groups?.find(members => members.includes(actor)) ?? [actor]
    return [...shown, ...turns].filter(p => group.includes(p)).length
  }
  // Först får alla sina säkra turer (#1288). De extra går sedan först till dem som gärna står i centrum.
  const done = (actor: string) => times(actor) >= guaranteed ? 1 : 0
  const later = (actor: string) => actors.length > 3 && !groups && done(actor) && stillsam(game)(actor) ? 1 : 0
  for (let i = 0; i < count; i++) turns.push([...actors].sort((a, b) => done(a) - done(b) || later(a) - later(b) || times(a) - times(b))[0]!)
  return turns
}

export function startBet(game: Game, context: RoundContext): Game | undefined {
  const queue = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  if (!game.phase.startsWith('round-') || queue.length < 2) return
  const children = queue.filter(p => context.child?.includes(p))
  const groups = queue.length >= TEAMS_FROM ? teamsOf(queue) : undefined
  const actors = groups ? groups.map(group => group[0]!) : waitedFirst(game, queue)
  const guaranteed = wanted(game)
  const order = fill(game, actors, [], [], turnsFor(game, actors.length, ROUNDS), groups, guaranteed)
  const bet = turn({ queue: order, children, used: [], pair: 0, stage: 'betting', finished: false, wagers: [], passed: [], groups, ...guaranteed > 1 && { twice: true as const } }, order)
  return { ...game, ready: undefined, overrides: undefined, wait: undefined, bet }
}

const version = (bet: Bet): Version => bet.children.includes(bet.queue[0]!) ? 'child' : 'adult'
const limit = (attempt: Attempt) => attempt.seconds === null ? SONG_LIMIT : attempt.seconds * 1000

/** När servern själv ska agera: då tiden tar slut och då resultatet är förbi. */
export function betCloses(bet: Bet): number {
  if (bet.finished) return Infinity
  if (bet.stage === 'running') return bet.attempt!.startedAt + limit(bet.attempt!)
  // Under omröstningen går ingen klocka.
  return bet.stage === 'result' || bet.stage === 'ready' ? bet.until ?? Infinity : Infinity
}

/** De som tittade på: anslutna, kvar i spelet och inte med i laget som gjorde utmaningen. */
function watchers(game: Game, bet: Bet, online: string[]) {
  const group = groupOf(bet, bet.queue[0]!)
  return game.players.filter(p => !game.left.includes(p) && !hacking(game, p) && !group.includes(p) && online.includes(p))
}

// Betalar ut en gång: vinsten till varje i laget, och satsningarna efter utfallet.
function payout(game: Game, bet: Bet, now: number): Game {
  // En klarad utmaning är värd mindre ju fler turer man har, så att alla turer tillsammans ger högst 80 (#1242).
  const group = groupOf(bet, bet.queue[0]!)
  const turns = [...bet.shown ?? [], ...bet.queue].filter(p => group.includes(p)).length
  const attempt = { ...bet.attempt!, reward: bet.attempt!.reward ? challengeReward(turns) : 0 }
  const coins = { ...game.coins }
  const pay = (player: string, amount: number) => { coins[player] = (coins[player] ?? 0) + amount }
  if (attempt.reward) for (const player of groupOf(bet, bet.queue[0]!)) if (!game.left.includes(player)) pay(player, attempt.reward)
  for (const wager of bet.wagers ?? []) if (!game.left.includes(wager.player)) pay(wager.player, attempt.cleared === (wager.pick === 'yes') ? wager.amount : -wager.amount)
  return { ...game, coins, bet: { ...bet, attempt, stage: 'result', until: now + RESULT_TIME } }
}

// Avgör utmaningen. Sedan röstar de som tittade. Utan någon som tittar gäller klockans utfall.
function decide(game: Game, event: Event, online: string[]): Game | undefined {
  const bet = game.bet!
  const attempt = settle(bet.attempt!, event)
  if (!attempt) return
  const decided = { ...bet, attempt }
  return watchers(game, bet, online).length
    ? { ...game, bet: { ...decided, stage: 'vote', until: undefined, votes: {} } }
    : payout(game, decided, event.now)
}

// När alla anslutna som tittade har röstat avgör majoriteten. Lika räknas som klarad.
function tally(game: Game, context: RoundContext): Game {
  const bet = game.bet!
  const voters = watchers(game, bet, context.online)
  if (!voters.every(p => p in bet.votes!)) return game
  const cleared = voters.length ? voters.filter(p => bet.votes![p]).length * 2 >= voters.length : !!bet.attempt!.cleared
  return payout(game, { ...bet, attempt: { ...bet.attempt!, cleared, reward: cleared ? REWARD : 0 } }, context.now)
}

export function betVote(game: Game, player: string, cleared: boolean, context: RoundContext): Game | undefined {
  const { bet } = game
  if (!bet || bet.stage !== 'vote' || player in bet.votes! || !watchers(game, bet, context.online).includes(player)) return
  return tally({ ...game, bet: { ...bet, votes: { ...bet.votes, [player]: cleared } } }, context)
}

const wait = (bet: Bet) => version(bet) === 'child' ? CHILD_WAIT : ADULT_WAIT

function run(game: Game, bet: Bet, now: number): Game {
  const { seconds, hold } = ORAL_PAIRS[bet.pair]![version(bet)]
  return { ...game, bet: { ...bet, stage: 'running', until: undefined, attempt: { version: version(bet), seconds, hold, startedAt: now } } }
}

/** Mobilens tryck: Start (bara barn), Stopp eller Jag missade. Bara den som är på tur. */
export function betTap(game: Game, player: string, tap: 'begin' | 'stop' | 'missed', context: RoundContext): Game | undefined {
  const { bet } = game
  if (!bet || bet.finished || game.paused || bet.queue[0] !== player) return
  if (tap === 'begin') {
    return bet.stage === 'ready' && version(bet) === 'child' ? run(game, bet, context.now) : undefined
  }
  const attempt = bet.attempt
  if (bet.stage !== 'running' || !attempt || context.now - attempt.startedAt < DOUBLE_TAP) return
  if (attempt.hold !== (tap === 'missed')) return
  return decide(game, { type: tap, now: context.now }, context.online)
}

/** Satsningen på Ja eller Nej: ett vad per spelare, på en insats som spelaren har råd med. Avstå är också ett val. */
export function placeWager(game: Game, player: string, pick: 'yes' | 'no' | 'abstain' | 'raise', amount: number, context: RoundContext): Game | undefined {
  const { bet } = game
  if (pick === 'raise') return raiseWager(game, player, amount, context.now)
  if (!bet || bet.finished || bet.stage !== 'betting' || game.paused || !eligible(game, bet, context.online).includes(player)) return
  if (pick === 'abstain') return { ...game, bet: { ...bet, passed: [...(bet.passed ?? []), player] } }
  if ((pick !== 'yes' && pick !== 'no') || !STAKES.includes(amount) || amount > (game.coins?.[player] ?? 0)) return
  return { ...game, bet: { ...bet, wagers: [...(bet.wagers ?? []), { player, pick, amount }], stakedAt: { ...bet.stakedAt, [player]: context.now } } }
}

/** Det som går att lägga på: bara den som har satsat, tills klockan startar, och aldrig mer än man har (#1326). */
function raises(game: Game, bet: Bet, player: string): number[] {
  const wager = (bet.wagers ?? []).find(w => w.player === player)
  if (!wager || (bet.stage !== 'betting' && bet.stage !== 'ready') || game.left.includes(player)) return []
  return STAKES.filter(more => wager.amount + more <= (game.coins?.[player] ?? 0))
}

/** Lägger på mer på samma svar. Ett tryck tätt efter det förra är ett dubbeltryck. */
function raiseWager(game: Game, player: string, more: number, now: number): Game | undefined {
  const bet = game.bet
  if (!bet || bet.finished || game.paused || !raises(game, bet, player).includes(more)) return
  const wager = bet.wagers!.find(w => w.player === player)!
  if (now - (bet.stakedAt?.[player] ?? -DOUBLE_TAP) < DOUBLE_TAP) return
  return { ...game, bet: { ...bet, wagers: bet.wagers!.map(w => w === wager ? { ...w, amount: w.amount + more } : w), stakedAt: { ...bet.stakedAt, [player]: now } } }
}

/** Stänger satsningen när alla anslutna som får satsa har gjort det. Ingen klocka stänger den (#1013). */
export function syncWagers(game: Game, context?: RoundContext): Game {
  const { bet } = game
  if (!context || !bet || bet.finished || game.paused) return game
  // Den som tappar anslutningen stoppar inte omröstningen.
  if (bet.stage === 'vote') return tally(game, context)
  if (bet.stage !== 'betting') return game
  if (eligible(game, bet, context.online).length) return game
  return { ...game, bet: { ...bet, stage: 'ready', until: context.now + wait(bet) } }
}

export function timeoutBet(game: Game, context: RoundContext): Game | undefined {
  const bet = game.bet!
  if (game.paused || betCloses(bet) > context.now) return
  if (bet.stage === 'ready') return run(game, bet, context.now)
  if (bet.stage === 'running') return decide(game, { type: 'timeout', now: context.now }, context.online)
  // Den som inte är ansluten väntar till sist, så att ingen blir stående på en tur.
  const rest = bet.queue.slice(1)
  const online = (player: string) => context.online.includes(player)
  return { ...game, bet: turn({ ...bet, shown: [...(bet.shown ?? []), bet.queue[0]!] }, [...rest.filter(online), ...rest.filter(p => !online(p))]) }
}

/** Spelledaren byter till ett nytt par innan klockan har startat. */
export function swapPair(game: Game, now: number): Game | undefined {
  const { bet } = game
  if (!bet || bet.finished || bet.stage !== 'ready') return
  const pair = draw(bet.used)
  return pair === undefined ? undefined : { ...game, bet: { ...bet, pair, used: [...bet.used, pair], until: now + wait(bet) } }
}

/** Tar bort den som har lämnat och fryser tiden under paus. I lag tar nästa i laget över. */
export function syncBet(game: Game, context?: RoundContext): Game {
  const { bet } = game
  if (!bet || bet.finished) return game
  let queue = bet.queue.flatMap(p => game.left.includes(p) ? groupOf(bet, p).filter(m => m !== p && !game.left.includes(m)).slice(0, 1) : [p])
  // Den som lämnar tar inte med sig några omgångar (#1011). Med en ensam kvar får ingen fler.
  const actors = [...new Set(queue)]
  if (game.players.filter(p => !game.left.includes(p)).length < 2) queue = actors
  else if (actors.length) queue = fill(game, actors, queue, bet.shown ?? [], bet.queue.length - queue.length, bet.groups, bet.twice ? 2 : 1)
  if (queue[0] !== bet.queue[0]) return { ...game, bet: turn(bet, queue) }
  // Någon annan i kön kan ha lämnat samtidigt som pausen upphörde, så frysningen hanteras även då.
  const current = queue.length === bet.queue.length && queue.every((p, i) => p === bet.queue[i]) ? game : { ...game, bet: { ...bet, queue } }
  if (!context) return current
  if (game.paused) return bet.frozenAt === undefined ? { ...current, bet: { ...current.bet!, frozenAt: context.now } } : current
  if (bet.frozenAt === undefined) return current
  const paused = context.now - bet.frozenAt
  const attempt = bet.attempt && { ...bet.attempt, startedAt: bet.attempt.startedAt + paused }
  const until = bet.until === undefined ? undefined : bet.until + paused
  return { ...current, bet: { ...current.bet!, ...attempt && { attempt }, ...until !== undefined && { until }, frozenAt: undefined } }
}

/**
 * Under satsningen ser bara de som får satsa utmaningen. Därefter syns den på TV:n och för den på tur (#1013).
 * Satsningar syns bara för den som satsade, tills de är avgjorda.
 */
export function betView(game: Game, bet: Bet, player: string | undefined, now: number, online?: string[]): NonNullable<GameView['bet']> {
  if (bet.finished) return { stage: 'done' }
  const actor = bet.queue[0]!
  const mine = player === actor
  const { text, seconds, hold } = ORAL_PAIRS[bet.pair]![version(bet)]
  const attempt = bet.attempt
  const seat = (p: string) => game.players.indexOf(p) + 1
  const decided = bet.stage === 'result'
  const wager = player === undefined ? undefined : (bet.wagers ?? []).find(w => w.player === player)
  const more = player === undefined ? [] : raises(game, bet, player)
  const team = bet.groups?.findIndex(group => group.includes(player ?? actor))
  return {
    stage: bet.stage,
    actor: seat(actor),
    ...(bet.stage === 'betting' ? player !== undefined && !groupOf(bet, actor).includes(player)
      : player === undefined || mine || bet.stage === 'vote') && { challenge: { text, seconds, hold, clip: betClip(bet.pair, version(bet)) } },
    // En vuxen och TV:n ser nedräkningen till den egna starten. Ett barn har Start i stället (#1262).
    ...bet.stage === 'ready' && bet.until !== undefined && version(bet) === 'adult' && (player === undefined || mine)
      && { startsIn: Math.max(0, bet.until - (bet.frozenAt ?? now)) },
    ...bet.stage === 'ready' && version(bet) === 'child' && mine && { start: true as const },
    ...bet.stage === 'running' && seconds !== null && { remaining: Math.max(0, attempt!.startedAt + seconds * 1000 - (bet.frozenAt ?? now)) },
    // Hur många av dem som tittade och inte har röstat än, bara på TV:n.
    ...bet.stage === 'vote' && player === undefined && { votesLeft: watchers(game, bet, online ?? game.players).filter(p => !(p in bet.votes!)).length },
    ...bet.stage === 'betting' && { acted: [...(bet.wagers ?? []).map(w => w.player), ...(bet.passed ?? [])].map(seat).sort((a, b) => a - b) },
    ...bet.stage === 'betting' && player === undefined && { missing: eligible(game, bet, online ?? game.players).map(seat) },
    ...decided && { cleared: !!attempt!.cleared, reward: attempt!.reward ?? 0 },
    ...decided && player === undefined && { wagers: (bet.wagers ?? []).map(w => ({ seat: seat(w.player), pick: w.pick, amount: w.amount, won: attempt!.cleared === (w.pick === 'yes') })) },
    ...player !== undefined && { mine },
    ...player !== undefined && (bet.stage === 'betting' || bet.stage === 'vote' || decided || (bet.stage === 'ready' && wager)) && { me: {
      balance: game.coins?.[player] ?? 0,
      may: bet.stage === 'betting' && !game.left.includes(player) && !groupOf(bet, actor).includes(player) && !acted(bet, player),
      ...wager && { stake: { pick: wager.pick, amount: wager.amount } },
      ...more.length > 0 && { raise: more },
      ...(bet.passed ?? []).includes(player) && { passed: true },
      ...decided && wager && { won: attempt!.cleared === (wager.pick === 'yes') },
      ...bet.stage === 'vote' && watchers(game, bet, [player]).length > 0 && (player in bet.votes! ? { voted: true as const } : { vote: true as const })
    } },
    ...bet.groups && team !== undefined && team >= 0 && { team: team + 1 },
    ...bet.groups && player === undefined && { teams: bet.groups.map(group => group.map(seat)) }
  }
}
