import { MAX_PLAYERS, MIN_PLAYERS } from './limits.js'
import { presentation, cast } from './presentation.js'
import { sampleCatalogue } from './story-blocks.js'
import { createMystery, type Mystery, type Tone } from './mystery.js'
import { narration, narrationManuscript } from './narration.js'
import { syncCharade, award, protest, vote, timeout, charadeView, type Charade, type RoundContext } from './charades.js'
import { drawOrder, startMinigame, type Minigame } from './playOrder.js'
import { stopTiming, syncTiming, timeoutTiming, timingActive, timingView, type Timing } from './timing.js'
import { currentQuestion, questionCount, answer, everyoneReady, hits, rewards, markReady, next as nextQuestion, settleWyr, startWyr, type Wyr } from './wyr.js'
import { hasActed, openAuction, passAuction, placeBid, winningBids, type Auction, type Kind } from './auction.js'
import type { Advantage, FinalStep, GameView, Phase } from '@tomteland/shared'

export type { Phase, RoundContext }

export type Game = {
  mystery?: Mystery
  /** Minispelen på plats 2–10 (#476), lottade vid start. Aldrig i vyn. */
  order?: Minigame[]
  phase: Phase
  players: string[]
  left: string[]
  done: string[]
  paused: boolean
  starters: string[]
  ready?: string[]
  overrides?: string[]
  minigame?: Charade
  /** Gissa tiden (#514). Tiderna lämnar aldrig servern medan spelet pågår. */
  timing?: Timing
  /** Tre minuter före eller efter minispelet (#314). `frozen` är tiden som återstår under paus. */
  wait?: { after: boolean, deadline: number, frozen?: number }
  /** Would you rather efter introt, innan första rundan. Fasen är fortfarande 'intro'. */
  wyr?: Wyr
  lastQuestionIds?: string[]
  /** Poäng per Big Five-drag efter Would you rather (ordning enligt TRAITS). Bara internt, aldrig i vyn. */
  traits?: Record<string, number[]>
  coins?: Record<string, number>
  /** Köpta fördelar per spelare (#341). Bara ägaren får se sina. */
  advantages?: Record<string, Advantage[]>
  /** Auktionen efter ett minispel (#491). Finns bara när något ska säljas. */
  auction?: Auction
  /** Offentligt resultat av tidiga gissningar: bara antal rätt, aldrig kombinationen. */
  guesses?: { player: string, correct: number }[]
  /** Satt när en helt rätt tidig gissning har avslutat spelet i förtid. */
  winner?: string
  /** Förseglade slutgissningar per spelare. Lämnar aldrig servern. */
  sealed?: Record<string, Answer[]>
  /** Satt när inlämningen är avslutad och bedömd: de som hade rätt lösning (vinnaren utses i #126). */
  solved?: string[]
  /** Finalens klocka (#367): öppen diskussion först, sedan betänketid. `frozen` är tiden som återstår under paus. */
  finalClock?: { stage: FinalStep, deadline: number, frozen?: number }
  /** Klippet som berättaren har pratat klart (#583). Glöms när berättaren byter klipp eller tystnar. */
  told?: string
}

type Answer = { culprit: string, item: string, place: string, motive: string }
const ANSWER_KEYS = ['culprit', 'item', 'place', 'motive'] as const
/** Försök per spelare, tidiga gissningar och finalen sammanlagt. */
export const ATTEMPTS = 2

/** Gissningen öppnas när det här minispelet är slut. */
const GUESS_AFTER = 6
export const WAIT_TIME = 180000

export type Command =
  | { type: 'start', players: string[], tone?: Tone }
  | { type: 'ready' | 'override', phase: Phase, player: string }
  | { type: 'timeout' }
  /** Ändrar inget själv, men låter spelet reagera på att anslutningar ändrats (till exempel Would you rather). */
  | { type: 'sync' }
  | { type: 'award', phase: Phase, player: string, winner: number }
  | { type: 'protest', phase: Phase, player: string }
  | { type: 'vote', phase: Phase, player: string, agree: boolean }
  | { type: 'guess', player: string, culprit: string, item: string, place: string, motive: string }
  | { type: 'seal', player: string, guesses: Answer[] }
  | { type: 'wyr', player: string, pick: number, guess: number }
  | { type: 'wyrnext', player: string }
  | { type: 'stop', player: string }
  | { type: 'bid', player: string, kind: Kind, amount: number }
  | { type: 'pass', player: string }
  | { type: 'done' | 'next' | 'pause' | 'resume' | 'leave', player: string }
  | { type: 'host', action: 'pause' | 'resume' | 'restart' | 'skip' | 'remove' | 'introdone', seat?: number, step?: FinalStep }
  /** TV:n: berättarens klipp är slut. */
  | { type: 'narrated', clip: string }

export function newGame(): Game {
  return { phase: 'lobby', players: [], left: [], done: [], paused: false, starters: [] }
}

// Readiness is valid only for a connected seat in the current room.
export function connectedVotes(game: Game, online: string[]) {
  const ready = (game.ready ?? []).filter(p => !game.left.includes(p) && online.includes(p))
  return { ready, overrides: (game.overrides ?? []).filter(p => ready.includes(p)) }
}

export const DISCUSSION_TIME = 5 * 60000
export const THINK_TIME = 5 * 60000

export function play(game: Game, command: Command, context?: RoundContext): Game | undefined {
  if (command.type === 'narrated') {
    return command.clip !== game.told && command.clip === narration(game, context?.now) ? { ...game, told: command.clip } : undefined
  }
  const played = playOn(game, command, context)
  return played?.told && played.told !== narration(played, context?.now) ? { ...played, told: undefined } : played
}

function playOn(game: Game, command: Exclude<Command, { type: 'narrated' }>, context?: RoundContext): Game | undefined {
  const applied = apply(game, command, context)
  if (!applied) return
  const updated = syncTiming(judge(settleAuction(applied, context)))
  if (updated.wyr) {
    const required = context ? waitingFor(updated, context) : []
    const wyr = settleWyr(updated.wyr, required)
    let settled = wyr === updated.wyr ? updated : { ...updated, wyr }
    // Bara övergången till avslöjandet betalar, även när en frånkoppling utlöser den.
    if (game.wyr?.stage === 'placing' && wyr.stage === 'reveal') {
      const coins = { ...updated.coins }
      for (const [player, amount] of Object.entries(rewards(wyr))) {
        if (!updated.left.includes(player)) coins[player] = (coins[player] ?? 0) + amount
      }
      settled = { ...settled, coins }
    }
    // När alla har tryckt på nästa fråga, eller de som inte har det kopplat från, går spelet vidare.
    return !settled.paused && everyoneReady(wyr, required) ? moveOn(settled, context) : settled
  }
  if (!context) return updated
  if (updated.ready && !updated.paused) {
    const active = updated.players.filter(p => !updated.left.includes(p))
    const { ready, overrides } = connectedVotes(updated, context.online)
    if (ready.length < active.length && active.length >= 2 && overrides.length * 2 <= active.length) {
      return { ...updated, ready, overrides }
    }
    return startMinigame({ ...updated, ready: undefined, overrides: undefined }, { ...context, online: ready })
  }
  return syncFinalClock(syncWait(game, syncCharade(updated, context), context), context)
}

// Auktionen är klar när alla som räknas har bjudit eller avstått. Då visas buden, vinnarna betalar och får sina fördelar.
function settleAuction(game: Game, context?: RoundContext): Game {
  const auction = game.auction
  if (!auction || auction.resolved || game.paused) return game
  if (!waitingFor(game, context).every(p => hasActed(auction, p))) return game
  return resolveAuction(game, auction)
}

function resolveAuction(game: Game, auction: Auction): Game {
  const won = winningBids(auction, p => !game.left.includes(p))
  const coins = { ...game.coins }
  const advantages = { ...game.advantages }
  for (const bid of won) {
    coins[bid.player] = (coins[bid.player] ?? 0) - bid.amount
    advantages[bid.player] = [...advantages[bid.player] ?? [], { id: `${game.phase}-${bid.kind}`, kind: bid.kind, price: bid.amount }]
  }
  return { ...game, coins, advantages, auction: { ...auction, resolved: won } }
}

// Öppnar fönstret efter ett avslutat minispel och fryser tiden under paus.
function syncWait(previous: Game, game: Game, context: RoundContext): Game {
  const ended = (previous.minigame && !previous.minigame.finished && game.minigame?.finished)
    || (timingActive(previous) && game.timing?.finished)
  const wait = ended ? { after: true, deadline: context.now + WAIT_TIME } : game.wait
  if (!wait) return game
  if (game.paused && wait.frozen === undefined) {
    return { ...game, wait: { ...wait, frozen: Math.max(0, wait.deadline - context.now) } }
  }
  if (!game.paused && wait.frozen !== undefined) {
    return { ...game, wait: { after: wait.after, deadline: context.now + wait.frozen } }
  }
  return ended ? { ...game, wait } : game
}

// Finalens klocka fryser under paus, precis som fönstren kring minispelen.
function syncFinalClock(game: Game, context: RoundContext): Game {
  const clock = game.finalClock
  if (!clock) return game
  if (game.paused && clock.frozen === undefined) {
    return { ...game, finalClock: { ...clock, frozen: Math.max(0, clock.deadline - context.now) } }
  }
  if (!game.paused && clock.frozen !== undefined) {
    return { ...game, finalClock: { stage: clock.stage, deadline: context.now + clock.frozen } }
  }
  return game
}

// Efter fem minuters diskussion öppnas betänketiden. Efter betänketiden bedöms det som har förseglats.
function turnFinal(game: Game, context: RoundContext): Game | undefined {
  const clock = game.finalClock!
  if (!finalOpen(game) || game.paused || clock.frozen !== undefined || clock.deadline > context.now) return
  return clock.stage === 'discussion' ? startThinking(game, context.now) : judge(game, true)
}

function startThinking(game: Game, now: number): Game {
  return { ...game, finalClock: { stage: 'thinking', deadline: now + THINK_TIME } }
}

// Efter fönstret före minispelet tar ”redo”-steget vid. Ensam kvar finns inget minispel att förbereda.
function endWait(game: Game, context?: RoundContext): Game {
  const active = game.players.filter(p => !game.left.includes(p))
  // Auktionen hålls efter varje minispel utom det sista (#491).
  if (game.wait!.after) {
    const auction = auctionOpens(game) ? openAuction(context?.auction ?? []) : undefined
    return { ...game, wait: undefined, ...auction && { auction } }
  }
  return active.length >= 2 ? { ...game, wait: undefined, ready: [] } : { ...game, wait: undefined, minigame: undefined }
}

function apply(game: Game, command: Exclude<Command, { type: 'narrated' }>, context?: RoundContext): Game | undefined {
  if (command.type === 'start') {
    const count = new Set(command.players).size
    if (game.phase !== 'lobby' || count < MIN_PLAYERS || count > MAX_PLAYERS) return
    const players = [...new Set(command.players)]
    const result = createMystery(sampleCatalogue, {
      tone: command.tone ?? 'family', profiles: players.map(player => ({ player }))
    })
    if (!result.ok) return
    const { mystery } = result
    return { ...game, phase: 'intro', players, mystery, order: drawOrder() }
  }
  if (command.type === 'sync') return game.wyr || game.auction ? game : undefined
  if (command.type === 'timeout') {
    if (!context) return
    if (game.finalClock) return turnFinal(game, context)
    if (timingActive(game)) return timeoutTiming(game, context)
    if (!game.wait) return timeout(game, context)
    return !game.paused && game.wait.deadline <= context.now ? endWait(game, context) : undefined
  }
  if (command.type === 'host') return hostAction(game, command, context)
  const { player } = command
  if (game.phase === 'lobby' || !game.players.includes(player) || game.left.includes(player)) return
  const active = game.players.filter(p => !game.left.includes(p))
  if (command.type === 'leave') return removePlayer(game, player)
  if (command.type === 'pause') {
    if (game.paused || timingActive(game)) return
    return { ...game, paused: true, starters: [] }
  }
  if (command.type === 'resume') {
    if (!game.paused || game.starters.includes(player)) return
    return settle({ ...game, starters: [...game.starters, player] })
  }
  if (command.type === 'award') {
    if (!context || game.paused || command.phase !== game.phase) return
    return award(game, player, command.winner, context)
  }
  if (command.type === 'protest') {
    if (!context || game.paused || command.phase !== game.phase) return
    return protest(game, player, context)
  }
  if (command.type === 'vote') {
    if (!context || game.paused || command.phase !== game.phase) return
    return vote(game, player, command.agree, context)
  }
  if (command.type === 'wyr') {
    if (!game.wyr || game.paused) return
    const wyr = answer(game.wyr, player, command.pick, command.guess, waitingFor(game, context))
    return wyr && { ...game, wyr }
  }
  if (command.type === 'wyrnext') {
    if (!game.wyr || game.paused) return
    const wyr = markReady(game.wyr, player)
    if (!wyr) return
    return everyoneReady(wyr, waitingFor(game, context)) ? moveOn({ ...game, wyr }, context) : { ...game, wyr }
  }
  if (command.type === 'stop') return context && stopTiming(game, player, context)
  if (game.paused || game.wyr || timingActive(game) || (game.minigame && !game.minigame.finished)) return
  // Spelet har avslutats i förtid: inget mer att gissa eller gå vidare med.
  if (game.winner) return
  if (command.type === 'ready') {
    if (!context || !game.ready || game.phase !== command.phase || game.ready.includes(player)) return
    return { ...game, ready: [...game.ready, player] }
  }
  if (command.type === 'override') {
    if (!context || game.phase !== command.phase || !game.ready?.includes(player) || game.overrides?.includes(player)) return
    return { ...game, overrides: [...game.overrides ?? [], player] }
  }
  if (command.type === 'bid' || command.type === 'pass') {
    const { auction } = game
    if (!auction) return
    const placed = command.type === 'pass'
      ? passAuction(auction, player)
      : placeBid(auction, player, command.kind, command.amount, game.coins?.[player] ?? 0)
    return placed && settleAuction({ ...game, auction: placed }, context)
  }
  if (game.ready || (game.wait && !game.wait.after)) return
  if (command.type === 'seal') {
    if (!finalOpen(game) || game.sealed?.[player] || game.finalClock?.stage !== 'thinking') return
    const left = attemptsLeft(game, player)
    if (!left || command.guesses.length > left) return
    return { ...game, sealed: { ...game.sealed, [player]: command.guesses } }
  }
  if (command.type === 'guess') {
    // Tidiga gissningar öppnas efter sjätte minispelet. Finalens slutgissning är ett eget moment (#125).
    if (!guessOpen(game)) return
    // Ett tidigt försök per spelare; det andra är finalens slutgissning.
    if (game.guesses?.some(g => g.player === player)) return
    const { solution } = game.mystery!
    const correct = ANSWER_KEYS.filter(key => command[key] === solution[key]).length
    const guessed = { ...game, guesses: [...game.guesses ?? [], { player, correct }] }
    // En helt rätt tidig gissning avslutar spelet i förtid och gissaren vinner.
    return correct === 4 ? { ...guessed, phase: 'final', winner: player, wait: undefined } : guessed
  }
  if (command.type === 'done') {
    if (game.done.includes(player)) return
    return { ...game, done: [...game.done, player] }
  }
  if (command.type === 'next') {
    // Frånkopplade nissar som inte har lämnat spelet får aldrig stoppa de andra.
    const waitFor = context ? active.filter(p => context.online.includes(p)) : active
    if (game.phase === 'final' || game.wait || (game.auction && !game.auction.resolved) || !waitFor.every(p => game.done.includes(p))) return
    return advance(game, context)
  }
}

// De spelare som Would you rather väntar på: kvar i spelet och anslutna.
function waitingFor(game: Game, context?: RoundContext) {
  const active = game.players.filter(p => !game.left.includes(p))
  return context ? active.filter(p => context.online.includes(p)) : active
}

// Nästa fråga, eller minispel 2 efter den sista.
function moveOn(game: Game, context?: RoundContext): Game {
  const active = game.players.filter(p => !game.left.includes(p))
  const following = active.length >= 2 ? nextQuestion(game.wyr!, active) : 'klar'
  return following === 'klar' || !following ? advance({ ...game, wyr: undefined, traits: game.wyr!.scores }, context, true) : { ...game, wyr: following }
}

function advance(game: Game, context?: RoundContext, afterWyr = false): Game {
  const active = game.players.filter(p => !game.left.includes(p))
  // Efter introt spelas Would you rather, minispel 1.
  if (game.phase === 'intro' && context && !afterWyr && active.length >= 2) {
    const wyr = startWyr(active, game.lastQuestionIds)
    return { ...game, wyr, lastQuestionIds: wyr.questionIds, done: [] }
  }
  const next = { ...game, phase: PHASES[PHASES.indexOf(game.phase) + 1], done: [], timing: undefined, auction: undefined }
  if (next.phase === 'final') return { ...next, minigame: undefined, finalClock: { stage: 'discussion', deadline: (context?.now ?? 0) + DISCUSSION_TIME } }
  if (context && next.phase.startsWith('round-') && active.length >= 2) {
    return { ...next, wait: { after: false, deadline: context.now + WAIT_TIME } }
  }
  return { ...next, minigame: undefined }
}

function removePlayer(game: Game, player: string): Game {
  const without = (list: string[]) => list.filter(p => p !== player)
  const coins = { ...game.coins }
  delete coins[player]
  const advantages = game.advantages && { ...game.advantages }
  delete advantages?.[player]
  return settle({ ...game, coins, ...advantages && { advantages }, left: [...game.left, player], done: without(game.done), starters: without(game.starters) })
}

// TV:ns val gäller hela spelet och kräver ingen omröstning bland spelarna.
function hostAction(game: Game, command: Extract<Command, { type: 'host' }>, context?: RoundContext): Game | undefined {
  if (game.phase === 'lobby') return
  // Alven har pratat klart: alla går vidare utan att trycka Klar.
  if (command.action === 'introdone') return game.phase === 'intro' && !game.paused && !game.wyr ? advance(game, context) : undefined
  if (command.action === 'pause') return game.paused || timingActive(game) ? undefined : { ...game, paused: true, starters: [] }
  if (command.action === 'resume') return game.paused ? { ...game, paused: false, starters: [] } : undefined
  if (command.action === 'restart') {
    return { ...newGame(), lastQuestionIds: game.lastQuestionIds }
  }
  if (command.action === 'remove') {
    const { seat } = command
    const player = Number.isInteger(seat) ? game.players[seat! - 1] : undefined
    return player && !game.left.includes(player) ? removePlayer(game, player) : undefined
  }
  if (command.action === 'skip') {
    // Skippet gäller bara det steg TV:n visade (#620). Utanför finalen finns inget steg.
    if (command.step !== game.finalClock?.stage) return
    // TV:n hoppar över diskussionen, eller avslutar betänketiden och bedömer.
    if (finalOpen(game)) return game.finalClock?.stage === 'discussion' ? startThinking(game, context?.now ?? 0) : judge(game, true)
    if (game.wyr) return advance({ ...game, wyr: undefined }, context, true)
    // TV:ns hoppa över avslutar auktionen med de bud som finns.
    if (game.auction && !game.auction.resolved) return resolveAuction(game, game.auction)
    if (game.wait) return endWait(game, context)
    if (timingActive(game)) return { ...game, timing: { ...game.timing!, finished: true } }
    const round = game.minigame
    return round && !round.finished ? { ...game, minigame: { ...round, finished: true } } : undefined
  }
}

// Strict majority of every remaining player, disconnected ones included.
function settle(game: Game): Game {
  const remaining = game.players.length - game.left.length
  if (!game.paused || game.starters.length * 2 <= remaining) return game
  return { ...game, paused: false, starters: [] }
}

// Auktion efter alla minispel utom det sista, som följs av finalen.
function auctionOpens(game: Game) {
  return game.phase.startsWith('round-') && Number(game.phase.slice(6)) < 10
}

function auctionView(game: Game, auction: Auction, player?: string): NonNullable<GameView['auction']> {
  const seat = (p: string) => game.players.indexOf(p) + 1
  const own = player !== undefined && game.players.includes(player)
  const bid = own ? auction.bids.find(b => b.player === player) : undefined
  return {
    items: auction.items,
    resolved: auction.resolved !== undefined,
    acted: [...auction.bids.map(b => b.player), ...auction.passed].map(seat).sort((a, b) => a - b),
    // Buden visas bara på TV:n, och bara när alla har bjudit eller avstått.
    ...auction.resolved && player === undefined && {
      results: auction.bids.map(b => ({ seat: seat(b.player), kind: b.kind, amount: b.amount, won: auction.resolved!.some(w => w.player === b.player) }))
    },
    ...own && { me: { balance: game.coins?.[player] ?? 0, passed: auction.passed.includes(player), ...bid && { bid: { kind: bid.kind, amount: bid.amount } } } }
  }
}

function guessOpen(game: Game) {
  if (!game.phase.startsWith('round-')) return false
  const number = Number(game.phase.slice(6))
  return number > GUESS_AFTER || (number === GUESS_AFTER && !!(game.timing ?? game.minigame)?.finished)
}

function finalOpen(game: Game) {
  return game.phase === 'final' && !game.winner && !game.solved
}

function attemptsLeft(game: Game, player: string) {
  return ATTEMPTS - (game.guesses?.filter(g => g.player === player).length ?? 0)
}

// Alla bedöms på en gång: när ingen med försök kvar återstår, eller när TV:n avslutar inlämningen.
// Frånkopplade väntas in, så att en låst skärm aldrig kostar någon gissningen.
function judge(game: Game, closed = false): Game {
  if (!finalOpen(game) || game.paused) return game
  const active = game.players.filter(p => !game.left.includes(p))
  if (!closed && active.some(p => attemptsLeft(game, p) > 0 && !game.sealed?.[p])) return game
  const { solution } = game.mystery!
  const solved = active.filter(p => game.sealed?.[p]?.some(answer => ANSWER_KEYS.every(key => answer[key] === solution[key])))
  return { ...game, solved }
}

// Offentligt före bedömningen: vem som har förseglat och vem som väntas in. Aldrig något svar.
function finalView(game: Game, player: string | undefined, now: number): NonNullable<GameView['final']> {
  const active = game.players.filter(p => !game.left.includes(p))
  const seats = (test: (p: string) => boolean) => active.filter(test).map(p => game.players.indexOf(p) + 1)
  const closed = game.solved !== undefined
  const clock = game.finalClock && { stage: game.finalClock.stage, remaining: game.finalClock.frozen ?? Math.max(0, game.finalClock.deadline - now) }
  const view = {
    closed,
    ...clock && { clock },
    sealed: seats(p => !!game.sealed?.[p]),
    waiting: closed ? [] : seats(p => attemptsLeft(game, p) > 0 && !game.sealed?.[p])
  }
  if (player === undefined || !active.includes(player)) return view
  const sealed = !!game.sealed?.[player]
  const left = attemptsLeft(game, player)
  const open = game.finalClock?.stage === 'thinking'
  return { ...view, me: { attemptsLeft: left, sealed, ...!closed && !sealed && left > 0 && open && { options: guessOptions(game) } } }
}

// Offentligt: bara plats vid bordet och antal rätt. En helt rätt gissning röjs inte här (#123).
function guessResults(game: Game) {
  const results = (game.guesses ?? []).filter(g => g.correct < 4)
    .map(g => ({ seat: game.players.indexOf(g.player) + 1, correct: g.correct }))
  return results.length ? results : undefined
}

function guessView(game: Game, player: string) {
  const left = game.guesses?.some(g => g.player === player) ? 0 : 1
  return { attemptsLeft: left, options: guessOptions(game), canGuess: left > 0 }
}

// Valen är hela paketets utbud i katalogens ordning; inget pekar ut den rätta lösningen.
function guessOptions(game: Game) {
  const pack = sampleCatalogue.packs.find(p => p.id === game.mystery!.packId)!
  return {
    culprit: game.players.map((_, index) => index + 1),
    item: pack.items, place: pack.places, motive: game.mystery!.plan[3].motives
  }
}

function wyrView(game: Game, wyr: Wyr, player?: string): NonNullable<GameView['wyr']> {
  const seat = (p: string) => game.players.indexOf(p) + 1
  const question = currentQuestion(wyr)
  const revealed = wyr.stage === 'reveal'
  return {
    question: wyr.index + 1, total: questionCount(wyr), text: question.text, options: question.options, stage: wyr.stage,
    // Före avslöjandet: vem som har svarat. Efter: vem som är klar för nästa fråga. Aldrig vad någon valde.
    answered: (revealed ? wyr.ready : Object.keys(wyr.picks)).map(seat).sort((a, b) => a - b),
    ...player && player in wyr.buddies && { me: { buddy: seat(wyr.buddies[player]), answered: revealed ? wyr.ready.includes(player) : player in wyr.picks } },
    ...revealed && {
      positions: Object.fromEntries(Object.entries(wyr.picks).filter(([p]) => !game.left.includes(p)).map(([p, pick]) => [seat(p), pick])),
      hits: hits(wyr).map(hit => ({ guesser: seat(hit.guesser), buddy: seat(hit.buddy) }))
    }
  }
}

const PHASES: Phase[] = ['lobby', 'intro', 'round-2', 'round-3', 'round-4', 'round-5', 'round-6', 'round-7', 'round-8', 'round-9', 'round-10', 'final']

/** Public view without player identities; `me` only for that player. */
export function view(game: Game, player?: string, now = Date.now(), names?: string[], online?: string[]): GameView {
  const remaining = game.players.length - game.left.length
  const present = online ? game.players.filter(p => !game.left.includes(p) && online.includes(p)) : undefined
  const own = player !== undefined && game.players.includes(player)
  const spoken = narration(game, now)
  return {
    ...game.mystery && game.mystery.tone !== 'traditional' && { tone: game.mystery.tone },
    ...names && { names },
    ...player === undefined && { story: presentation(game, names), ...cast(game) && { cast: cast(game) }, ...spoken && { narration: spoken } },
    ...spoken && { narrationText: narrationManuscript()[spoken] },
    ...spoken && spoken !== game.told && { narrating: true },
    phase: game.phase, paused: game.paused, players: remaining,
    done: present ? game.done.filter(p => present.includes(p)).length : game.done.length, ...present && { present: present.length }, starters: game.starters.length, needed: Math.floor(remaining / 2) + 1,
    ...game.ready && { preparation: {
      missing: game.players.flatMap((p, index) => !game.left.includes(p) && !game.ready!.includes(p) ? [index + 1] : []),
      votes: game.overrides?.length ?? 0,
      voted: own && !!game.overrides?.includes(player),
      ready: own && game.ready.includes(player)
    } },
    ...!game.ready && !(game.wait && !game.wait.after) && !game.timing && game.minigame && { minigame: charadeView(game, game.minigame, player, now) },
    ...game.timing && { timing: timingView(game, game.timing, player, now) },
    ...game.wait && { wait: { after: game.wait.after, remaining: game.wait.frozen ?? Math.max(0, game.wait.deadline - now) } },
    ...game.wyr && { wyr: wyrView(game, game.wyr, player) },
    ...game.winner && { winner: game.players.indexOf(game.winner) + 1 },
    ...guessResults(game) && { guessResults: guessResults(game) },
    guessOpen: guessOpen(game),
    ...own && guessOpen(game) && { guess: guessView(game, player) },
    ...game.phase === 'final' && !game.winner && { final: finalView(game, player, now) },
    ...own && game.advantages?.[player] && { advantages: game.advantages[player] },
    ...game.auction && { auction: auctionView(game, game.auction, player) },
    ...own && { me: { done: game.done.includes(player), started: game.starters.includes(player), left: game.left.includes(player) } }
  }
}
