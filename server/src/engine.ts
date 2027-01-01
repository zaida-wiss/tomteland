import { MAX_PLAYERS, MIN_PLAYERS } from './limits.js'
import { showPoints } from './timePoints.js'
import { presentation, framkommet, alarmText } from './presentation.js'
import { NISSAR, NISSE_IDS } from './nisseTexter.js'
import { explanation, sampleCatalogue } from './story-blocks.js'
import { createMystery, type Mystery, type Tone } from './mystery.js'
import { narration, narrationManuscript, narrationWords, scripted, larmId, losningId } from './narration.js'
import { awaited, holdRound, releaseRound, stillWaiting, type Between } from './rounds.js'
import { syncCharade, guessCard, timeout, advanceSeries, leaveCharadeResult, endCharades, charadeView, isActor, swapActor, swapCandidates, type Charade, type Series, type RoundContext } from './charades.js'
import { betActive, betTap, betVote, betView, placeWager, swapPair, syncBet, syncWagers, timeoutBet, type Bet } from './bet.js'
import { lettersActive, lettersView, play as playLetters, skipLetters, syncLetters, timeoutLetters, type Letters } from './letters.js'
import { parcelActive, parcelView, passParcel, skipParcel, syncParcel, timeoutParcel, type Parcel } from './parcel.js'
import { leanRacers, raceActive, raceView, skipRace, syncRace, timeoutRace, type Race, type Side, type Trouble } from './race.js'
import { helloClip } from './callClips.js'
import { clueForSale, clueToPeek, freeRef, heardClues, spoken as spokenClue, withSpares, type Ref } from './clueDeal.js'
import { comment, nameClip, nudgeDue, nudged, type Nudge, type Quip } from './quips.js'
import { moveSkaters, skatingActive, skatingView, skipSkating, syncSkating, timeoutSkating, type Move, type Skating } from './skating.js'
import { aboutMinigame, drawExtra, drawPlaces, orderFor, playsCharades, startMinigame, type Minigame } from './playOrder.js'
import { beginTiming, payTiming, redoTiming, startUtslag, stopTiming, syncTiming, timeoutTiming, timingActive, timingView, type Timing } from './timing.js'
import { clearTurn, drawingView, guessDrawing, leaveTurn, pauseTurn, readyTurn, resumeTurn, skipTurn, strokeTurn, tickTurn, undoTurn, type Stroke, type Turn } from './drawing.js'
import { drawingOptions, remember } from './turns.js'
import { setupView, toggleActor, toggleShort } from './setup.js'
import { advanceMatch, BETWEEN_TIME, endMatch, matchView, replaceDrawer, startMatch, type Match } from './drawingMatch.js'
import { beginSorting, moveWaiting, redoSorting, setSortingSize, skipSorting, sortingActive, sortingView, stopSorting, syncSorting, timeoutSorting, type Sorting } from './sorting.js'
import { castVote, reactionActive, reactionView, syncReaction, timeoutReaction, type Reaction } from './reaction.js'
import { tipView, dealTips, hangUp, type Tip } from './tips.js'
import { currentQuestion, questionCount, answer, everyoneReady, hits, rewards, markReady, next as nextQuestion, settleWyr, startWyr, type Wyr } from './wyr.js'
import type { Advantage, FinalStep, GameView, HostStep, Mission, Phase } from '@tomteland/shared'
import { randomInt, randomUUID } from 'node:crypto'
import { MISSIONS } from './missions.js'
import { MENU, pickMinigame, startMini, toMenu, playAgain, type MiniId } from './mini.js'
import { addEarned, resultView } from './result.js'
import { admit, open } from './latecomer.js'
import { hacking, noHack, payHacks, refundHacks, startWithoutHackers } from './hacker.js'
import { ITEMS, hasActed, openAuction, openWar, passAuction, placeBid, raiseBid, soldOut, winningBids, type Auction, type Kind } from './auction.js'

export type { Phase, RoundContext }

export type Game = {
  /** Läget som valdes efter portalen (#816): hela spelet eller bara minispel. Låst för kvällen. */
  mode?: 'full' | 'mini'
  /** Valen före ett spel (#1288): kortare spel, och vilka som ritar eller visar. */
  short?: true
  actors?: string[]
  /** De som inte fick köra i ett kortare spel. De går först nästa gång. */
  waited?: string[]
  /** Läge B: andra varvet av samma spel, så att alla får köra två gånger. */
  second?: true
  /** Läge B: menyn visas och TV:n väljer nästa spel. */
  menu?: true
  /** Läge B: det valda spelet. */
  pick?: MiniId
  skating?: Skating
  race?: Race
  /** Berättarens skämt när någon åker ut (#1108). */
  quip?: Quip
  /** När berättaren får tipsa den som kört fast (#1115). */
  nudge?: Nudge
  /** Låses vid start: minispelen spelas på sina lottade platser (#720). */
  wired?: true
  mystery?: Mystery
  /** Minispelen på plats 2–10 (#476), lottade vid start. Aldrig i vyn. */
  order?: Minigame[]
  /** Platserna 2–10 (#1116), lottade vid start. Vyn visar bara den aktuella. */
  places?: string[]
  /** Det senast startade minispelet och dess plats (#916). */
  lastPlayed?: { phase: string, id: Minigame }
  phase: Phase
  players: string[]
  left: string[]
  /** Nya spelare som väntar på nästa steg (#1317), hur många som har kommit in efter start, och hur många
   *  stugors samtal var och en av dem missade. */
  queued?: string[]
  joined?: number
  missed?: Record<string, number>
  /** Det som den som har lämnat får tillbaka med QR-koden (#1306). `at` styr raderingen vid midnatt. */
  away?: Record<string, { at: number, phase: Phase } & Kept>
  done: string[]
  paused: boolean
  starters: string[]
  ready?: string[]
  /** Peka ut på den här platsen (#493). Utan `target` väljer `by` fortfarande, om inte valet är avbrutet. */
  /** `price`: vad köparen betalade. `escaped`: de som har slutit sig fria med Friköp eller pengar (#494). */
  pointing?: { by: string, target?: string, cancelled?: true, price?: number, escaped?: string[] }
  overrides?: string[]
  /** Rundan vars minispel TV:n hoppade över från Snart minispel (#731). */
  skipped?: Phase
  minigame?: Charade
  /** Charadomgångarna och poängen i julcharader (#974). Finns bara under minispelet. */
  series?: Series
  /** Gissa tiden (#514). Tiderna lämnar aldrig servern medan spelet pågår. */
  timing?: Timing
  /** Rita-gissa (#503): turen som pågår, och de ord som redan använts i spelet. Ordet lämnar aldrig servern här. */
  /** Rita-gissa: en tur, eller en per lag när man är fler än tio. */
  drawing?: Turn[]
  drawingWords?: string[]
  /** Sorteringskampen (#518). Tiderna lämnar aldrig servern före start. */
  sorting?: Sorting
  /** Reaktionsfoto (#529). Fotona finns aldrig här, bara vilka som har skickat ett. */
  reaction?: Reaction
  /** Säker på det? (#534). */
  bet?: Bet
  /** Bokstavsgröten (#547). Orden lämnar aldrig servern medan spelet pågår. */
  letters?: Letters
  /** Paketet som sprängs (#1014). */
  parcel?: Parcel
  /** Rita-gissa i lag (#505), från fyra spelare. */
  drawingMatch?: Match
  /** Tre minuter före eller efter minispelet (#314). `frozen` är tiden som återstår under paus. */
  wait?: { after: boolean, deadline: number, frozen?: number }
  /** Anonyma tips (#212). Var och en får bara se sitt eget, när det ringer. */
  tips?: Tip[]
  /** Would you rather efter introt, innan första rundan. Fasen är fortfarande 'intro'. */
  wyr?: Wyr
  lastQuestionIds?: string[]
  /** Poäng per Big Five-drag efter Would you rather (ordning enligt TRAITS). Bara internt, aldrig i vyn. */
  traits?: Record<string, number[]>
  coins?: Record<string, number>
  /** Senast köpta samtalet per spelare (#217). `phase` är platsen: högst ett köp på den. */
  calls?: Record<string, { villager: string, phase: Phase, clue?: Ref, done?: boolean }>
  /** Nissarna som varje spelare har pratat med (#1221). Bara ägaren får veta vad de berättade. */
  heard?: Record<string, string[]>
  /** Ledtrådarna ur köpta samtal (#904). */
  bought?: Record<string, Ref[]>
  /** Vad ett eget samtal säger när Tjuvkika redan har gett allt i det (#1364), per spelare och samtal. */
  spare?: Record<string, Record<number, string>>
  /** Platsen där spelaren senast köpte ett uppdrag (#219). Tillsammans med `calls`: högst ett köp per plats. */
  missionBought?: Record<string, Phase>
  /** Köpta fördelar per spelare (#341). Bara ägaren får se sina. */
  advantages?: Record<string, Advantage[]>
  /** Köpta uppdrag per spelare (#496). `task` är radnummer i listan när uppdraget har startats. Bara ägaren får se dem. */
  missions?: Record<string, { id: string, task?: number, failed?: true }[]>
  /** Tryck på Misstänkt (#324), för avslöjandet. `hit`: den utpekade hade ett aktiverat uppdrag som ingen hunnit avslöja. */
  accusations?: { by: string, target: string, phase: Phase, hit: boolean }[]
  /** Radnummer i uppdragslistan som redan har kommit i det här spelet. */
  missionsUsed?: number[]
  /** Ingen löste mysteriet i finalen: extra minispel, och sedan går en ny gissning att köpa (#312). */
  extra?: boolean
  /** Tomtepengar som tjänats på platsen, per spelare (#760). */
  earned?: Record<string, number>
  /** Fördelar som har använts på platsen (#495). Aldrig mot vem. */
  /** `gave`: om fördelen gav något (#497, #498). */
  /** `late`: använd efter platsens sammanställning (#498), och redovisas i nästa. */
  used?: { player: string, kind: Kind, gave?: boolean, late?: true }[]
  /** Vad en fördel visade, bara för den som använde den. Försvinner när platsen lämnas. */
  answers?: Record<string, { kind: 'peek' | 'reveal', target: string, ref?: Ref, found?: true, nr: number }>
  /** Ledtrådarna i den ordning var och en hörde dem (#497). */
  clueLog?: Record<string, Ref[]>
  /** Hacker (#362): vem som hackar vem på platsens minispel. Bara hackaren får veta det före utfallet. */
  hacks?: Record<string, { target: string, advantage: Advantage }>
  /** Tjuvknep och Peka ut som använts utanför förberedelsen och väntar på nästa tillfälle (#1369). */
  nextHacks?: Record<string, { target: string, advantage: Advantage }>
  nextPoint?: { by: string, advantage: Advantage }
  /** Efter ett minispel, en skärm i taget (#760): först utfallet, sedan resultatlistan. `wyr` är listan efter Would you rather. */
  summary?: 'round' | 'outcome' | 'scores' | 'wyr'
  /** Väntan på Redo inför nästa runda (#1075). `ready` och `overrides` gäller då den. */
  between?: Between
  /** Skridskobanor där alla redan har ställt in mobilen (#1159). */
  warmed?: string[]
  /** Vad som har hänt visas på en egen skärm efter Would you rather, före auktionen (#946). */
  news?: true
  /** Auktionen efter ett minispel (#491). Finns bara när något ska säljas. */
  auction?: Auction
  /** Sådant som framkommit om en nisse (`about`: spelarens nyckel, eller nissens id N01–N30, #1221). Utan `player` har alla fått veta det, annars bara den spelaren (#685). */
  found?: { about: string, text: string, player?: string }[]
  /** Offentligt resultat av tidiga gissningar: bara antal rätt, aldrig kombinationen. */
  guesses?: { player: string, correct: number }[]
  /** Satt när spelet har en vinnare: en helt rätt tidig gissning, eller finalens bedömning (#126). */
  winner?: string
  /** Förseglade slutgissningar per spelare. Lämnar aldrig servern. */
  sealed?: Record<string, Answer[]>
  /** Satt när inlämningen är avslutad och bedömd: de som hade rätt lösning. Tom när ingen löste mysteriet. */
  solved?: string[]
  /** Rätta lösare med lika högsta saldo: ett utslag (#127) måste skilja dem åt. */
  tiebreak?: string[]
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
export const CALL_PRICE = 50
// Provtext tills ledtrådarna från mysteriet finns (#11).

export type Command =
  | { type: 'start', players: string[], tone?: Tone, mode?: 'mini', story?: string }
  | { type: 'host', action: 'pick', minigame: MiniId }
  | { type: 'lean', leans: { player: string, side: Side, trouble?: Trouble, full?: boolean, at: number }[] }
  | { type: 'skate', moves: { player: string, move: Move, at: number }[] }
  | { type: 'host', action: 'menu' }
  | { type: 'ready' | 'override', phase: Phase, player: string }
  | { type: 'timeout' }
  | { type: 'nudge' }
  /** Ändrar inget själv, men låter spelet reagera på att anslutningar ändrats (till exempel Would you rather). */
  | { type: 'sync' }
  | { type: 'charadeguess', phase: Phase, player: string, card: string }
  | { type: 'vote', phase: Phase, player: string, cleared: boolean }
  | { type: 'guess', player: string, culprit: string, item: string, place: string, motive: string }
  | { type: 'seal', player: string, guesses: Answer[] }
  | { type: 'wyr', player: string, pick: number, guess: number }
  | { type: 'wyrnext', player: string }
  | { type: 'buymission', player: string }
  | { type: 'stop' | 'begin' | 'missed', player: string }
  /** Redo efter mellansteget i Gissa tiden (#633): de delade ettorna startar omspelet tillsammans. */
  | { type: 'redo', player: string }
  /** Satsning på om utmaningen klaras (#535). `abstain` är att avstå. Insatsen är 5, 10 eller 20. */
  | { type: 'wager', player: string, pick: 'yes' | 'no' | 'abstain' | 'raise', amount: number }
  | { type: 'drawstart' | 'drawready', player: string }
  | { type: 'stroke', player: string, stroke: Stroke }
  | { type: 'lettersmove', player: string, from: number, to: number | null, seen?: string }
  | { type: 'lettersskip', player: string }
  /** Reaktionsfoto (#530): `seat` är platsen för den man röstar på. */
  | { type: 'reactionvote', player: string, seat: number }
  | { type: 'parcelpass', player: string }
  /** Ett nätavbrott under Bokstavsgröten. Skickas bara av servern, aldrig av en klient. */
  | { type: 'drop' }
  /** `nr` är ordet som trycket gäller. */
  | { type: 'drawskip' | 'drawundo' | 'drawclear', player: string, nr: number }
  /** Ett tryck på ett bildkort: gissningen. */
  | { type: 'drawguess', player: string, card: string }
  | { type: 'mission', player: string, id: string }
  | { type: 'accuse', player: string, target: number }
  /** Använder en köpt fördel (#632). Den försvinner ur spelarens fördelar. */
  | { type: 'use', player: string, advantage: string, target?: number }
  | { type: 'bid', player: string, kind: Kind, amount: number }
  | { type: 'pass', player: string }
  | { type: 'point', player: string, seat: number }
  /** Den utpekade betalar dubbla priset för att slippa (#494). */
  | { type: 'payfree', player: string }
  | { type: 'raise', player: string, amount: number }
  | { type: 'call', player: string, villager: string }
  | { type: 'hangup', player: string }
  /** Spelaren har hört det anonyma tipset och lägger på. */
  | { type: 'tipheard', player: string, id: string }
  | { type: 'done' | 'next' | 'pause' | 'resume' | 'leave', player: string }
  /** Servern, när den som har lämnat skannar QR-koden igen (#1306). Ingen klient kan skicka det. */
  | { type: 'rejoin', player: string }
  /** Servern, när en ny spelare har valt nisse mitt i spelet (#1317). Ingen klient kan skicka det. */
  | { type: 'join', player: string }
  | { type: 'host', action: 'pause' | 'resume' | 'restart' | 'skip' | 'remove' | 'introdone' | 'stop' | 'swap' | 'sortsize' | 'sortmove' | 'sortredo' | 'short' | 'actor', seat?: number, step?: HostStep, size?: number, to?: number }
  /** TV:n: berättarens klipp är slut. */
  | { type: 'narrated', clip: string }

// Lagspelet i Rita-gissa pågår tills det har fått ett resultat.
const matchActive = (game: Game) => !!game.drawingMatch && !game.drawingMatch.result
const timed = (game: Game) => timingActive(game) || sortingActive(game) || reactionActive(game) || lettersActive(game) || skatingActive(game) || parcelActive(game) || raceActive(game)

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
/** En ny gissning efter en final utan rätt svar (#312). */
export const GUESS_PRICE = 100

export function play(game: Game, command: Command, context?: RoundContext): Game | undefined {
  if (command.type === 'narrated') {
    // Namnet före repliken (#1108) räknas inte: det är repliken som ska vara sagd.
    const said = command.clip === narration(game) ? command.clip : command.clip.split('+').pop()!
    if (said !== narration(game)) return
    // Skämtet (#1108) sägs en gång. Sedan försvinner texten.
    if (said === game.quip?.clip) return { ...game, quip: { ...game.quip, done: true } }
    return said !== game.told ? { ...game, told: said } : undefined
  }
  const applied = playOn(game, command, context)
  const held = applied && holdRound(game, syncUtslag(payHacks(game, addEarned(game, startQueued(game, applied, context))), context), context)
  // Skämten och tipsen (#1108, #1115) räknas sist, när det är klart vad som har hänt.
  const played = held && context ? comment(game, held, context, scripted(held)) : held
  // Sist: den som väntar släpps in först när det är klart att inget pågår (#1317).
  const admitted = played && admit(played)
  return admitted?.told && admitted.told !== scripted(admitted) ? { ...admitted, told: undefined } : admitted
}

function playOn(game: Game, command: Exclude<Command, { type: 'narrated' }>, context?: RoundContext): Game | undefined {
  let applied = apply(game, command, context)
  if (!applied) return
  // Inför nästa runda (#1075) händer ingenting annat förrän väntan är slut.
  if (applied.between) {
    if (stillWaiting(applied, context)) return context ? { ...applied, ...connectedVotes(applied, context.online) } : applied
    applied = releaseRound(applied, context?.now ?? applied.between.at)
  }
  const updated = syncWagers(syncBet(payTiming(game, syncDrawing(syncReaction(syncSorting(syncTiming(judge(settleAuction(settleStep(applied, context), context)), context?.now), context?.now), context), context)), context), context)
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
    // Lämnar eller tappar den som väljer anslutningen är Peka ut förbrukad utan utpekning (#493).
    const by = updated.pointing?.by
    const current = choosing(updated) && (updated.left.includes(by!) || !context.online.includes(by!)) ? cancelPointing(updated) : updated
    const active = current.players.filter(p => !current.left.includes(p))
    const { ready, overrides } = connectedVotes(current, context.online)
    // Minispelet väntar också tills valet är gjort.
    if (choosing(current) || (ready.length < active.length && active.length >= 2 && overrides.length * 2 <= active.length)) {
      return { ...current, ready, overrides }
    }
    return startChosen({ ...current, ready: undefined, overrides: undefined }, { ...context, online: ready })
  }
  return syncFinalClock(syncWait(game, syncRace(syncParcel(syncSkating(syncLetters(advanceSeries(syncCharade(updated, context)), context), context), context), context), context), context)
}

// Läge B spelar det valda spelet, annars platsens.
const startChosen = (game: Game, context: RoundContext) => game.mode === 'mini' ? startMini(game, context)
  : game.phase === 'intro' ? startFirst(game) : startWithoutHackers(game, context, (g, c) => startMinigame(g, c))

// Would you rather, minispel 1, med alla som är kvar i spelet.
function startFirst(game: Game): Game {
  const wyr = startWyr(game.players.filter(p => !game.left.includes(p)), game.lastQuestionIds)
  return { ...game, wyr, lastQuestionIds: wyr.questionIds, done: [] }
}

const choosing = (game: Game) => !!game.pointing && !game.pointing.target && !game.pointing.cancelled
const cancelPointing = (game: Game): Game => ({ ...game, pointing: { ...game.pointing!, cancelled: true } })

// Rita-gissa: ritaren startar en tur, trycker på Jag är redo och ritar medan klockan går. Rätt och Hoppa över ger ett nytt ord.
type DrawingCommand = Extract<Command, { type: 'drawstart' | 'drawready' | 'stroke' | 'drawguess' | 'drawskip' | 'drawundo' | 'drawclear' }>
function drawing(game: Game, command: DrawingCommand, context?: RoundContext): Game | undefined {
  if (!context || game.paused || game.wyr) return
  if (command.type === 'drawstart') {
    if (game.drawingMatch && !game.drawingMatch.result) return
    const players = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
    const state = players.length >= 2 ? startMatch(players, game.drawingWords ?? [], game.left, context, drawingOptions(game)) : undefined
    return state && { ...game, ready: undefined, overrides: undefined, wait: undefined,
      drawing: state.turns, drawingMatch: state.match, drawingWords: state.used }
  }
  // Gissaren hör till turen med hens kort, alla andra kommandon till ritarens egen tur.
  const index = game.drawing?.findIndex(turn => command.type === 'drawguess' ? !!turn.cards[command.player] : turn.drawer === command.player) ?? -1
  if (index < 0) return
  // Klockan går före kommandot, så att ett streck efter att tiden tagit slut avvisas.
  const current = tickTurn(game.drawing![index]!, context.now)
  const put = (turn: Turn | undefined) => turn && { ...game, drawing: game.drawing!.map((old, i) => i === index ? turn : old) }
  switch (command.type) {
    case 'drawready': return put(readyTurn(current, command.player, context.now))
    case 'stroke': return put(strokeTurn(current, command.player, command.stroke, context.now))
    case 'drawundo': return put(undoTurn(current, command.player, command.nr, context.now))
    case 'drawclear': return put(clearTurn(current, command.player, command.nr, context.now))
    case 'drawskip': {
      const used = game.drawingWords ?? []
      const next = skipTurn(current, command.player, command.nr, used, context.now)
      return next && { ...put(next)!, drawingWords: [...used, next.word] }
    }
    case 'drawguess': {
      const next = guessDrawing(current, command.player, command.card, context.now)
      const match = game.drawingMatch
      if (!next || !match) return
      if (next.correct.length === current.correct.length) return put(next)
      const won = next.won!.at(-1)!
      const points = { ...match.points, [command.player]: (match.points[command.player] ?? 0) + won }
      // Den första som gissar rätt är den bästa. Ritaren får hälften av det (#1397).
      if (!current.correct.length) points[current.drawer] = (points[current.drawer] ?? 0) + showPoints(won)
      return { ...put(next)!, drawingMatch: { ...match, points } }
    }
  }
}

// Klockan för Rita-gissa fryser under paus och medan ritaren är frånkopplad (#733), och går annars vidare från där den stod.
function syncDrawing(game: Game, context?: RoundContext): Game {
  if (!game.drawing || !context) return game
  const turns = game.drawing.map(turn => {
    // Efter turen står inget still: spelet går vidare även om den som ritade är borta.
    const away = turn.stage !== 'finished' && !context.online.includes(turn.drawer)
    const marked = !away === !turn.away ? turn : { ...turn, away: away || undefined }
    const next = game.paused || away ? pauseTurn(marked, context.now) : tickTurn(resumeTurn(marked, context.now), context.now)
    // Alla anslutna gissare har rätt: turen är slut. En frånkopplad väntas inte in.
    // Har alla gissare lämnat är turen också slut.
    const guessers = Object.keys(next.cards)
    const solved = !game.paused && next.stage === 'drawing' && (guessers.every(p => game.left.includes(p)) ||
      next.correct.length > 0 && guessers.every(p => next.correct.includes(p) || game.left.includes(p) || !context.online.includes(p)))
    return solved ? { ...next, stage: 'finished' as const, deadline: undefined, frozen: undefined, away: undefined } : next
  })
  return syncMatch(turns.every((turn, i) => turn === game.drawing![i]) ? game : { ...game, drawing: turns }, context)
}

// När alla turer i omgången är slut väntar spelet en stund, sedan börjar nästa omgång eller så är spelet slut.
function syncMatch(game: Game, context: RoundContext): Game {
  const { drawing: turns, drawingMatch: match, drawingWords: used = [] } = game
  if (!turns || !match || match.result || game.paused) return game
  const gone = turns.findIndex(turn => turn.stage === 'waiting' && game.left.includes(turn.drawer))
  if (gone >= 0) {
    const state = replaceDrawer(match, turns[gone]!.team ?? 0, used, game.left, context)
    // Ingen kvar att ge turen till: den avslutas, så att omgången kan bli klar.
    const turn = state?.turn ?? { ...turns[gone]!, stage: 'finished' as const }
    return syncMatch({ ...game, drawing: turns.map((old, i) => i === gone ? turn : old), ...state && { drawingMatch: state.match, drawingWords: state.used } }, context)
  }
  if (turns.some(turn => turn.stage !== 'finished')) return game
  if (turns.every(turn => turn.deadline === undefined)) return { ...game, drawing: turns.map(turn => ({ ...turn, deadline: context.now + BETWEEN_TIME })) }
  if (turns.some(turn => turn.deadline !== undefined && turn.deadline > context.now)) return game
  const state = advanceMatch(match, turns, used, game.left, context)
  if (state.match.result) return payDrawing({ ...game, drawing: turns.map(turn => ({ ...turn, deadline: undefined })) }, state.match)
  return { ...game, drawing: state.turns, drawingMatch: state.match, drawingWords: state.used }
}

// Spelet är slut: poängen blir tomtepengar.
function payDrawing(game: Game, match: Match): Game {
  if (game.short) game = { ...game, waited: remember(game.waited, match.teams.flat(), match.drawn) }
  const coins = { ...game.coins }
  for (const [player, amount] of Object.entries(match.result!.payouts)) if (amount) coins[player] = (coins[player] ?? 0) + amount
  return { ...game, drawingMatch: match, ...Object.keys(coins).length && { coins } }
}

function startMission(game: Game, player: string, id: string, context: RoundContext): Game | undefined {
  const owned = game.missions?.[player] ?? []
  const mission = owned.find(m => m.id === id)
  if (!mission || mission.task !== undefined || game.left.includes(player)) return
  const used = game.missionsUsed ?? []
  const free = MISSIONS.map((_, index) => index).filter(index => !used.includes(index))
  const pool = free.length ? free : MISSIONS.map((_, index) => index)
  const task = pool[(context.draw ?? randomInt)(pool.length)]
  const started = owned.map(m => m.id === id ? { ...m, task } : m)
  return { ...game, missions: { ...game.missions, [player]: started }, missionsUsed: free.length ? [...used, task] : [task] }
}

const ACCUSE_PRICE = 50
const ACCUSE_PRIZE = 100
const failStarted = (owned: NonNullable<Game['missions']>[string]) => owned.map(m => m.task === undefined ? m : { ...m, failed: true as const })
const accused = (game: Game, player: string) => game.accusations?.find(a => a.by === player && a.phase === game.phase)
const mayAccuse = (game: Game) => !!game.wait && !game.paused && !game.winner

// Misstänkt (#324): kostar 50, en gång per spelare och plats. Har den utpekade ett aktiverat uppdrag har det misslyckats.
// Vinsten betalas först när platsen lämnas, så att saldot inte avslöjar något i förväg.
function accuse(game: Game, player: string, seat: number): Game | undefined {
  const target = game.players[seat - 1]
  const coins = game.coins?.[player] ?? 0
  if (!mayAccuse(game) || !game.players.includes(player) || game.left.includes(player) || !target || target === player || game.left.includes(target)) return
  if (accused(game, player) || coins < ACCUSE_PRICE) return
  const owned = game.missions?.[target] ?? []
  const hit = owned.some(m => m.task !== undefined && !m.failed)
  return {
    ...game, coins: { ...game.coins, [player]: coins - ACCUSE_PRICE },
    ...hit && { missions: { ...game.missions, [target]: failStarted(owned) } },
    accusations: [...game.accusations ?? [], { by: player, target, phase: game.phase, hit }]
  }
}

function accuseView(game: Game, player: string): GameView['accuse'] {
  if (!mayAccuse(game) || game.left.includes(player)) return
  const made = accused(game, player)
  const coins = game.coins?.[player] ?? 0
  return { price: ACCUSE_PRICE, coins, open: !made && coins >= ACCUSE_PRICE,
    ...game.left.length > 0 && { gone: game.left.map(p => game.players.indexOf(p) + 1) }, ...made && { target: game.players.indexOf(made.target) + 1 } }
}

// Innan platsen lämnas får de som gissade rätt sina pengar.
function payAccusers(game: Game): Game['coins'] {
  const winners = (game.accusations ?? []).filter(a => a.phase === game.phase && a.hit && !game.left.includes(a.by))
  if (!winners.length) return game.coins
  const coins = { ...game.coins }
  for (const { by } of winners) coins[by] = (coins[by] ?? 0) + ACCUSE_PRIZE
  return coins
}

function withoutStarted(missions: NonNullable<Game['missions']>): NonNullable<Game['missions']> {
  return Object.fromEntries(Object.entries(missions).map(([player, owned]) => [player, owned.filter(m => m.task === undefined)]))
}

function missionView({ id, task }: { id: string, task?: number }): Mission {
  return task === undefined ? { id } : { id, text: MISSIONS[task], clip: 'uppdrag-' + task }
}

// När alla som räknas har bjudit eller avstått visas buden och den öppna budgivningen börjar (#492).
// Den är klar när allt är sålt. Då betalar vinnarna och får sina fördelar. Under paus står nedräkningarna stilla.
function settleAuction(game: Game, context?: RoundContext): Game {
  const auction = game.auction
  if (!auction || auction.resolved) return game
  const now = context?.now ?? 0
  if (auction.war) {
    const war = Object.fromEntries(Object.entries(auction.war).map(([kind, clock]) => {
      if (game.paused) return [kind, { ...clock, frozen: clock.frozen ?? Math.max(0, clock.closes - now) }]
      return [kind, clock.frozen === undefined ? clock : { closes: now + clock.frozen }]
    }))
    return soldOut(war, now) ? resolveAuction(game, auction) : { ...game, auction: { ...auction, war } }
  }
  if (game.paused || !waitingFor(game, context).every(p => hasActed(auction, p))) return game
  const war = openWar(auction, p => !game.left.includes(p), now)
  return war ? { ...game, auction: { ...auction, war } } : resolveAuction(game, auction)
}

function resolveAuction(game: Game, auction: Auction): Game {
  const won = winningBids(auction, p => !game.left.includes(p))
  const coins = { ...game.coins }
  const advantages = { ...game.advantages }
  for (const bid of won) {
    coins[bid.player] = (coins[bid.player] ?? 0) - bid.amount
    advantages[bid.player] = [...advantages[bid.player] ?? [], { id: `${auction.opening ? 'wyr' : game.phase}-${bid.kind}`, kind: bid.kind, price: bid.amount }]
  }
  return { ...game, coins, advantages, auction: { ...auction, war: undefined, resolved: won } }
}

// Öppnar fönstret efter ett avslutat minispel och fryser tiden under paus.
function syncWait(previous: Game, game: Game, context: RoundContext): Game {
  const ended = (game.series ? game.series.done && !previous.series?.done : previous.minigame && !previous.minigame.finished && game.minigame?.finished)
    || (timingActive(previous) && game.timing?.finished)
    || (sortingActive(previous) && game.sorting?.finished)
    || (reactionActive(previous) && game.reaction?.finished)
    || (betActive(previous) && game.bet?.finished)
    || (lettersActive(previous) && game.letters?.finished)
    || (parcelActive(previous) && game.parcel?.stage === 'done')
    || (skatingActive(previous) && game.skating?.finished)
    || (raceActive(previous) && game.race?.finished)
    || (matchActive(previous) && game.drawingMatch?.result)
  // Först utfallet och resultatlistan (#760). Utslaget i finalen har ingen lista.
  if (ended && !game.timing?.utslag) return { ...game, summary: 'outcome', done: [] }
  const wait = ended ? { after: true, deadline: context.now + WAIT_TIME } : game.wait
  if (!wait) return game
  if (ended) game = dealTips(game, WAIT_TIME)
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
  return active.length >= 2 ? { ...game, wait: undefined, ready: [] } : { ...game, wait: undefined, minigame: undefined, series: undefined }
}

function apply(game: Game, command: Exclude<Command, { type: 'narrated' }>, context?: RoundContext): Game | undefined {
  if (game.between) {
    if (command.type === 'timeout' || command.type === 'drop') return
    if (command.type === 'sync') return game
    if (!['ready', 'override', 'leave', 'rejoin', 'join', 'pause', 'resume', 'host', 'use'].includes(command.type)) return
  }
  // Berättarens tips (#1115) är ett eget kommando, så att det aldrig tar spelens tidsgränser.
  if (command.type === 'nudge') return context && nudgeDue(game, context.now) ? nudged(game, context, scripted(game)) : undefined
  if (command.type === 'start') {
    const count = new Set(command.players).size
    const mode = command.mode ?? 'full'
    if (game.phase !== 'lobby' || count < MIN_PLAYERS || count > MAX_PLAYERS || (game.mode && game.mode !== mode)) return
    const players = [...new Set(command.players)]
    // Bara minispel: inget mysterium. Spelet börjar i menyn.
    if (mode === 'mini') return { ...game, mode, phase: 'round-2', players, menu: true }
    // TV:n har valt mysteriet (#1277). Utan val, som i utvecklingsläget, tas ett av dem.
    const packs = command.story === undefined ? sampleCatalogue.packs : sampleCatalogue.packs.filter(pack => pack.story === command.story)
    const result = createMystery({ ...sampleCatalogue, packs }, {
      tone: command.tone ?? 'family', profiles: players.map(player => ({ player, child: context?.child?.includes(player) })), allergies: context?.allergies
    })
    if (!result.ok) return
    const { mystery } = result
    const places = drawPlaces(sampleCatalogue.packs[0]!.places.filter(place => place !== 'torget'))
    return { ...game, mode, phase: 'intro', players, mystery, places, order: orderFor(places), ...context?.wired && { wired: true } }
  }
  if (command.type === 'sync') return game.wyr || game.news || game.summary || reactionActive(game) || lettersActive(game) || skatingActive(game) || parcelActive(game) || raceActive(game) || game.auction || game.drawing || choosing(game) ||
    game.minigame && !game.minigame.finished && game.minigame.correct?.length ? game : undefined
  if (command.type === 'drop') return (lettersActive(game) || skatingActive(game) || parcelActive(game) || raceActive(game)) && !game.paused ? { ...game, paused: true, starters: [] } : undefined
  if (command.type === 'timeout') {
    if (!context) return
    // Rita-gissa har egen klocka: när den gått ut byter turen steg, även om inget annat har hänt.
    const drawn = game.drawing && syncDrawing(game, context)
    if (drawn && drawn !== game) return drawn
    if (game.finalClock && !timingActive(game)) return turnFinal(game, context)
    // En sak säljs när dess nedräkning har gått ut (#492).
    if (game.auction?.war) return !game.paused && Object.values(game.auction.war).some(clock => clock.closes <= context.now) ? game : undefined
    if (timingActive(game)) return timeoutTiming(game, context)
    if (sortingActive(game)) return timeoutSorting(game, context)
    if (reactionActive(game)) return timeoutReaction(game, context)
    if (betActive(game)) return timeoutBet(game, context)
    if (lettersActive(game)) return timeoutLetters(game, context)
    if (parcelActive(game)) return timeoutParcel(game, context)
    if (skatingActive(game)) return timeoutSkating(game, context)
    if (raceActive(game)) return timeoutRace(game, context)
    if (!game.wait) return timeout(game, context)
    return !game.paused && game.wait.deadline <= context.now ? endWait(game, context) : undefined
  }
  if (command.type === 'host') return hostAction(game, command, context)
  // Klockan körs också här: mobiler som skickar hela tiden får inte hålla den borta (#1108).
  if (command.type === 'lean') {
    const leaned = context && leanRacers(game, command.leans)
    return leaned && (timeoutRace(leaned, context) ?? leaned)
  }
  if (command.type === 'skate') {
    const moved = context && moveSkaters(game, command.moves)
    return moved && (timeoutSkating(moved, context) ?? moved)
  }
  if (command.type === 'rejoin') return returnPlayer(game, command.player)
  if (command.type === 'join') {
    const { player } = command
    const known = game.players.includes(player) || !!game.queued?.includes(player)
    return !open(game) || known || game.players.length + (game.queued?.length ?? 0) >= MAX_PLAYERS ? undefined
      : { ...game, queued: [...game.queued ?? [], player] }
  }
  const { player } = command
  if (game.phase === 'lobby' || !game.players.includes(player) || game.left.includes(player)) return
  const active = game.players.filter(p => !game.left.includes(p))
  if (command.type === 'leave') return removePlayer(game, player, context?.now)
  // Utan mysterium finns ingen nästa plats.
  if (command.type === 'next' && game.mode === 'mini') return
  if (command.type === 'pause') {
    if (game.paused || timed(game)) return
    return { ...game, paused: true, starters: [] }
  }
  if (command.type === 'resume') {
    if (!game.paused || game.starters.includes(player)) return
    return settle({ ...game, starters: [...game.starters, player] })
  }
  if (command.type === 'charadeguess') {
    if (!context || game.paused || command.phase !== game.phase) return
    return guessCard(game, player, command.card, context)
  }
  if (command.type === 'vote') {
    if (!context || game.paused || command.phase !== game.phase) return
    return betActive(game) ? betVote(game, player, command.cleared, context) : undefined
  }
  if (command.type === 'reactionvote') return context && !game.paused ? castVote(game, player, command.seat, context) : undefined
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
  if (command.type === 'wager') return context && placeWager(game, player, command.pick, command.amount, context)
  if (command.type === 'redo') return context && redoTiming(game, player, context)
  if (command.type === 'stop' || command.type === 'begin' || command.type === 'missed') {
    if (!context) return
    if (betActive(game)) return betTap(game, player, command.type, context)
    if (command.type === 'begin') return beginTiming(game, player, context) ?? beginSorting(game, player, context)
    return command.type === 'stop' ? stopTiming(game, player, context) ?? stopSorting(game, player, context) : undefined
  }
  if (command.type === 'drawstart' || command.type === 'drawready' || command.type === 'stroke' || command.type === 'drawskip' || command.type === 'drawundo' || command.type === 'drawclear' || command.type === 'drawguess') return drawing(game, command, context)
  if (command.type === 'parcelpass') return context && passParcel(game, player, context)
  if (command.type === 'lettersmove' || command.type === 'lettersskip') {
    if (!context || game.paused || !game.letters) return
    // Ett sent drag mot ett annat ord skulle flytta en annan bokstav än den man tog i.
    if (command.type === 'lettersmove' && command.seen !== undefined && command.seen !== lettersView(game, game.letters, player, context.now).me?.tiles.join('')) return
    const letters = playLetters(game.letters, command.type === 'lettersmove'
      ? { type: 'move', player, from: command.from, to: command.to } : { type: 'skip', player }, context.now)
    return letters && { ...game, letters }
  }
  if (command.type === 'accuse') return accuse(game, player, command.target)
  if (command.type === 'mission') return context && startMission(game, player, command.id, context)
  if (command.type === 'use') return useAdvantage(game, player, command.advantage, command.target, context)
  if (command.type === 'guess') {
    // Gissningen går att lämna från marginalen även medan ett minispel pågår (#441). Paus stoppar allt.
    // Tidiga gissningar öppnas efter sjätte minispelet. Finalens slutgissning är ett eget moment (#125).
    if (game.paused || game.wyr || game.winner || game.solved || !guessOpen(game)) return
    // Ett tidigt försök per spelare; det andra är finalens slutgissning.
    if (game.guesses?.some(g => g.player === player)) return
    const { solution } = game.mystery!
    const correct = ANSWER_KEYS.filter(key => command[key] === solution[key]).length
    const guessed = { ...game, guesses: [...game.guesses ?? [], { player, correct }] }
    // En helt rätt tidig gissning avslutar spelet i förtid, med det som pågick, och gissaren vinner.
    return correct === 4 ? { ...guessed, phase: 'final', winner: player, wait: undefined, minigame: undefined, series: undefined, timing: undefined, sorting: undefined, reaction: undefined, bet: undefined, letters: undefined, parcel: undefined, skating: undefined, race: undefined, drawing: undefined, drawingMatch: undefined, auction: undefined, ready: undefined, overrides: undefined } : guessed
  }
  if (command.type === 'call') return buyCall(game, player, command.villager)
  if (command.type === 'buymission') return buyMission(game, player)
  if (command.type === 'hangup') {
    const call = game.calls?.[player]
    if (!call || call.done) return
    // Den man har pratat med har presenterat sig (#1221). Listan ligger kvar efter nästa samtal.
    const heard = game.heard?.[player] ?? []
    return {
      ...logged(game, player, call.clue), calls: { ...game.calls, [player]: { ...call, done: true } },
      heard: { ...game.heard, [player]: heard.includes(call.villager) ? heard : [...heard, call.villager] }
    }
  }
  if (command.type === 'tipheard') {
    const next = context && hangUp(game, player, command.id, context.now)
    const tip = next?.tips?.find(t => t.player === player && t.phase === command.id)
    return tip && logged(next!, player, freeRef(game, player, tip.text))
  }
  // Mellan två rundor (#1075) går minispelet inte, så Redo tas emot.
  if (!game.between && (game.paused || game.wyr || timed(game) || betActive(game) || matchActive(game) || (game.minigame && !game.minigame.finished))) return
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
  if (command.type === 'raise') {
    if (!game.auction || !context || game.paused) return
    const raised = raiseBid(game.auction, player, command.amount, game.coins?.[player] ?? 0, p => !game.left.includes(p), context.now)
    return raised && { ...game, auction: raised }
  }
  if (command.type === 'point') {
    // Man får peka ut sig själv (beslut 2026-12-23).
    const target = game.players[command.seat - 1]
    if (game.paused || !choosing(game) || game.pointing!.by !== player || !target || game.left.includes(target) || hacking(game, target) || game.pointing!.escaped?.includes(target)) return
    return pointAt(game, target)
  }
  if (command.type === 'payfree') {
    const price = escapeOf(game, player)?.price
    if (price === undefined) return
    const { by, price: paid, escaped = [] } = game.pointing!
    return { ...game, coins: { ...game.coins, [player]: game.coins![player]! - price }, pointing: { by, price: paid, escaped: [...escaped, player] } }
  }
  if (game.ready || (game.wait && !game.wait.after)) return
  if (command.type === 'seal') {
    if (!finalOpen(game) || game.sealed?.[player] || game.finalClock?.stage !== 'thinking') return
    const left = attemptsLeft(game, player)
    if (!left || command.guesses.length > left) return
    // Efter en final utan rätt svar kostar gissningen, och den betalas när den lämnas. Att avstå är gratis.
    const coins = game.extra && command.guesses.length ? { coins: { ...game.coins, [player]: game.coins![player]! - GUESS_PRICE } } : {}
    return { ...game, ...coins, sealed: { ...game.sealed, [player]: command.guesses } }
  }
  if (command.type === 'done') {
    if (game.done.includes(player)) return
    return { ...game, done: [...game.done, player] }
  }
  if (command.type === 'next') {
    // Frånkopplade nissar som inte har lämnat spelet får aldrig stoppa de andra.
    const waitFor = context ? active.filter(p => context.online.includes(p)) : active
    const again = game.phase === 'final' && game.solved?.length === 0
    if ((game.phase === 'final' && !again) || game.news || game.summary || game.wait || (game.auction && !game.auction.resolved) || !waitFor.every(p => game.done.includes(p))) return
    // Auktionen efter Would you rather följs av väntan före plats 2, inte av nästa plats (#897).
    if (game.auction?.opening) return leaveOpening(game, context)
    return again ? extraMinigame(game, active) : advance(game, context)
  }
}

const logged = (game: Game, player: string, ref: Ref | undefined): Game =>
  ref === undefined ? game : { ...game, clueLog: { ...game.clueLog, [player]: [...(game.clueLog?.[player] ?? []).filter(r => r !== ref), ref] } }

// Hur den utpekade kan slippa i förberedelsen (#494): skicka vidare med Friköp, eller betala dubbelt.
function escapeOf(game: Game, player: string): { pass?: string, price?: number, choices: string[] } | undefined {
  const pointing = game.pointing
  if (!game.ready || game.paused || pointing?.target !== player || game.left.includes(player)) return
  const choices = game.players.filter(p => p !== player && !game.left.includes(p) && !hacking(game, p) && !pointing.escaped?.includes(p))
  const pass = game.advantages?.[player]?.find(a => a.kind === 'pass')?.id
  const price = pointing.price !== undefined && spendable(game, player) >= pointing.price * 2 ? pointing.price * 2 : undefined
  if (!choices.length || (!pass && price === undefined)) return
  return { ...pass && { pass }, ...price !== undefined && { price }, choices }
}

// Den utpekade som kan slippa får ta ställning innan minispelet startar, även om hen redan var redo.
function pointAt(game: Game, target: string): Game {
  const next = { ...game, pointing: { ...game.pointing!, target } }
  return escapeOf(next, target) ? { ...next, ready: next.ready!.filter(p => p !== target) } : next
}

function escapeView(game: Game, player: string, now: number, online?: string[]): GameView['escape'] {
  const own = escapeOf(game, player)
  if (own) return { ...own, choices: own.choices.map(p => game.players.indexOf(p) + 1) }
  // Den lottade visaren kan använda Friköp innan charaden visas (#557). Det går inte att betala sig fri.
  const pass = game.advantages?.[player]?.find(a => a.kind === 'pass')?.id
  return pass && swapCandidates(game, player, now, online).length ? { pass, choices: [] } : undefined
}

// Friköp (#494, #557) förbrukas bara när någon annan faktiskt tar över.
function usePass(game: Game, player: string, id: string, target: number | undefined, context?: RoundContext): Game | undefined {
  const spent = { ...game, advantages: { ...game.advantages, [player]: game.advantages![player]!.filter(a => a.id !== id) },
    used: [...game.used ?? [], { player, kind: 'pass' as const }] }
  if (game.ready) {
    const chosen = game.players[(target ?? 0) - 1]
    if (!chosen || !escapeOf(game, player)?.choices.includes(chosen)) return
    return pointAt({ ...spent, pointing: { ...game.pointing!, escaped: [...game.pointing!.escaped ?? [], player] } }, chosen)
  }
  if (target !== undefined || !context) return
  const swapped = swapActor(spent, player, context)
  // Den utpekade som skickar vidare: TV:n får det nya namnet.
  if (!swapped || game.pointing?.target !== player) return swapped
  const actor = swapped.minigame!.passed && game.players.find(p => isActor(swapped.minigame!, p) && !isActor(game.minigame!, p))
  return { ...swapped, pointing: { ...game.pointing, target: actor || undefined, escaped: [...game.pointing.escaped ?? [], player] } }
}

const CHOOSES_PLAYER: Advantage['kind'][] = ['reveal', 'peek', 'hacker']
// Platserna (från 1) för de andra spelarna som är kvar.
const targets = (game: Game, player: string) => game.players.flatMap((p, index) => p !== player && !game.left.includes(p) ? [index + 1] : [])

/** Förberedelsen ”Snart minispel” inför ett minispel, inte mellan dess rundor. */
const preparingNow = (game: Game) => !!game.ready && !game.between
// Efter sista platsens minispel finns inget nästa tillfälle för Tjuvknep och Peka ut.
const noMoreMinigames = (game: Game) => game.phase === 'final' || (game.phase === 'round-10' && !game.ready && !(game.wait && !game.wait.after))

// Fördelar går att använda när som helst, utom under paus (#1369). Tjuvknep och Peka ut utanför
// förberedelsen väntar på nästa tillfälle.
function useAdvantage(game: Game, player: string, id: string, target?: number, context?: RoundContext): Game | undefined {
  if (game.advantages?.[player]?.some(a => a.id === id && a.kind === 'pass')) return usePass(game, player, id, target, context)
  const owned = game.advantages?.[player] ?? []
  const used = owned.find(advantage => advantage.id === id)
  if (!used || game.paused || game.winner || game.phase === 'lobby') return
  const now = preparingNow(game)
  if ((used.kind === 'hacker' || used.kind === 'point') && !now && noMoreMinigames(game)) return
  // Kräver fördelen en spelare väljs hen före Använd. Vid Peka ut väljer man efter (#493).
  if (CHOOSES_PLAYER.includes(used.kind) ? target === undefined || !targets(game, player).includes(target) : target !== undefined) return
  const spent = { ...game, advantages: { ...game.advantages, [player]: owned.filter(advantage => advantage.id !== id) } }
  // Efter minispelet har platsens sammanställning redan visats: redovisningen följer med till nästa.
  const late = !game.ready && (!!game.wait?.after || !!game.auction || game.summary === 'scores')
  const record = (gave?: boolean) => [...game.used ?? [], { player, kind: used.kind, ...gave !== undefined && { gave }, ...late && { late: true as const } }]
  if (used.kind === 'reveal') return reveal(spent, player, game.players[target! - 1]!, record)
  if (used.kind === 'peek') return peekAt(game, spent, player, game.players[target! - 1]!, record)
  if (used.kind === 'hacker') {
    const hack = { target: game.players[target! - 1]!, advantage: used }
    if (now ? noHack(game, player) : game.nextHacks?.[player]) return
    return { ...spent, ...now ? { hacks: { ...game.hacks, [player]: hack } } : { nextHacks: { ...game.nextHacks, [player]: hack } }, used: record() }
  }
  if (used.kind !== 'point' || (now ? noPoint(game) : game.nextPoint)) return
  const here = now && charadesNext(game)
  return { ...spent, ...here ? { pointing: { by: player, price: used.price } } : { nextPoint: { by: player, advantage: used } }, used: record() }
}

// Det som har väntat börjar gälla när nästa förberedelse öppnar.
function startQueued(before: Game, after: Game, context?: RoundContext): Game {
  if (preparingNow(before) || !preparingNow(after) || (!after.nextHacks && !after.nextPoint)) return after
  const point = after.nextPoint
  const pointing = point && !after.pointing && !after.left.includes(point.by) && charadesNext(after, context?.online)
  return {
    ...after,
    ...after.nextHacks && { hacks: { ...after.hacks, ...after.nextHacks }, nextHacks: undefined },
    ...pointing && { pointing: { by: point.by, price: point.advantage.price }, nextPoint: undefined }
  }
}

const nextAnswer = (game: Game, player: string) => (game.answers?.[player]?.nr ?? 0) + 1

// Avslöja uppdrag (#498): ett aktiverat uppdrag misslyckas. Att få veta att inget finns är också ett svar.
function reveal(spent: Game, player: string, target: string, record: (gave: boolean) => NonNullable<Game['used']>): Game {
  const owned = spent.missions?.[target] ?? []
  const found = owned.some(m => m.task !== undefined && !m.failed)
  return { ...spent,
    used: record(found),
    answers: { ...spent.answers, [player]: { kind: 'reveal', target, nr: nextAnswer(spent, player), ...found && { found: true as const } } },
    ...found && { missions: { ...spent.missions, [target]: failStarted(owned) } } }
}

// Det som användes i stugan har inte visats än, och följer med till nästa plats.
const unshown = (used: Game['used']) => used?.some(u => u.late) ? used.flatMap(({ late, ...u }) => late ? [u] : []) : undefined

// Tjuvkika (#497). Finns inget nytt att se får man veta det, och fördelen är kvar: den förbrukas aldrig utan verkan.
function peekAt(game: Game, spent: Game, player: string, target: string, record: (gave: boolean) => NonNullable<Game['used']>): Game {
  const ref = game.mystery?.calls && clueToPeek(game, player, target)
  const answers = { ...game.answers, [player]: { kind: 'peek' as const, target, nr: nextAnswer(game, player), ...ref !== undefined && { ref } } }
  if (ref === undefined) {
    const told = game.used?.some(u => u.player === player && u.kind === 'peek' && u.gave === false)
    return { ...game, answers, ...!told && { used: record(false) } }
  }
  const bought = { ...game.bought, [player]: [...game.bought?.[player] ?? [], ref] }
  return withSpares(logged({ ...spent, answers, bought, used: record(true) }, player, ref), player)
}

// Bara den första gäller före ett minispel.
const noPoint = (game: Game): 'taken' | undefined => game.pointing ? 'taken' : undefined
// Bara en julcharad har någon att peka ut.
function charadesNext(game: Game, online?: string[]) {
  return playsCharades(game, game.players.filter(p => !game.left.includes(p) && (!online || online.includes(p))).length)
}

// Varför Tjuvknep och Peka ut inte kan vänta på nästa tillfälle.
function laterView(game: Game, player: string): GameView['later'] {
  if (preparingNow(game) || !game.advantages?.[player]?.some(a => a.kind === 'hacker' || a.kind === 'point')) return
  const last = noMoreMinigames(game) ? 'last' as const : undefined
  const noHack = game.nextHacks?.[player] ? 'done' as const : last
  const noPoint = game.nextPoint ? 'taken' as const : last
  return noHack || noPoint ? { ...noHack && { noHack }, ...noPoint && { noPoint } } : undefined
}

// Peka ut så som den syns: under förberedelsen och under den utpekades omgång.
function pointingView(game: Game, player?: string): GameView['pointing'] {
  const pointing = game.pointing
  const round = game.minigame
  if (!pointing) return
  const target = pointing.target && !game.left.includes(pointing.target) ? pointing.target : undefined
  const turn = round && !round.finished && (target ? isActor(round, target) : !game.series || game.series.index === 0)
  if (!game.ready && !turn) return
  const seat = (p: string) => game.players.indexOf(p) + 1
  return {
    by: seat(pointing.by),
    ...target && { target: seat(target) },
    ...pointing.cancelled && { cancelled: true },
    ...target !== undefined && player === target && { you: true },
    ...choosing(game) && player === pointing.by && { choices: game.players.flatMap(p => game.left.includes(p) || hacking(game, p) || pointing.escaped?.includes(p) ? [] : [seat(p)]) }
  }
}

function answerView(game: Game, player: string, { kind, target, ref, found, nr }: NonNullable<Game['answers']>[string]): GameView['answer'] {
  const said = ref === undefined ? undefined : spokenClue(game, ref, player)
  return { kind, nr, seat: game.players.indexOf(target) + 1, found: !!found || ref !== undefined, ...said && { text: said.message, clip: said.clip } }
}

// Ett köp, samtal eller uppdrag, per spelare och plats. Det stoppar också dubbeltryck (#220).
// Köpen är öppna i väntan efter minispelet och under auktionen, tills allt är sålt.
const shopOpen = (game: Game) => !!game.wait || (!!game.auction && !game.auction.resolved)

// Pengarna i det egna budet är reserverade, så att ett köp aldrig kan göra saldot negativt.
function spendable(game: Game, player: string) {
  const bid = game.auction && !game.auction.resolved ? game.auction.bids.find(b => b.player === player) : undefined
  return (game.coins?.[player] ?? 0) - (bid?.amount ?? 0)
}

// Samtal går att köpa flera gånger på samma plats (#1325), men inte efter ett köpt uppdrag.
function canBuy(game: Game, player: string) {
  return shopOpen(game) && !game.paused && !game.winner && !game.left.includes(player)
    && game.missionBought?.[player] !== game.phase
    // Ett samtal som väntar på stugan får inte skrivas över av ett nytt köp (#1117).
    && !(game.calls?.[player] && !game.calls[player]!.done)
}

// Uppdraget är högst ett köp per plats, och säljs inte efter ett samtal på platsen.
const canBuyMission = (game: Game, player: string) => canBuy(game, player) && game.calls?.[player]?.phase !== game.phase

// Ett uppdrag kostar lika mycket som ett samtal. Raden i listan väljs först när man startar det (#496).
function buyMission(game: Game, player: string): Game | undefined {
  const coins = game.coins?.[player] ?? 0
  if (!game.players.includes(player) || !canBuyMission(game, player) || spendable(game, player) < CALL_PRICE) return
  return {
    ...game, coins: { ...game.coins, [player]: coins - CALL_PRICE },
    missions: { ...game.missions, [player]: [...game.missions?.[player] ?? [], { id: randomUUID() }] },
    missionBought: { ...game.missionBought, [player]: game.phase }
  }
}

function buyCall(game: Game, player: string, villager: string): Game | undefined {
  const coins = game.coins?.[player] ?? 0
  if (!game.players.includes(player) || !canBuy(game, player) || spendable(game, player) < CALL_PRICE) return
  const clue = clueForSale(game, player)
  // Varje samtal ska avslöja något (#1266). Utan ny ledtråd säljs inget samtal.
  if (clue === undefined && game.mystery) return
  return {
    ...game, coins: { ...game.coins, [player]: coins - CALL_PRICE },
    calls: { ...game.calls, [player]: { villager, phase: game.phase, ...clue !== undefined && { clue } } },
    ...clue !== undefined && { bought: { ...game.bought, [player]: [...game.bought?.[player] ?? [], clue] } }
  }
}

function callView(game: Game, player: string): GameView['call'] {
  const call = game.calls?.[player]
  // Köpta samtal ringer bara i detektivstugan (#1117). Annars väntar de dit.
  const unheard = call && !call.done ? call : undefined
  const active = game.wait?.after ? unheard : undefined
  if (game.left.includes(player) || game.winner || (!shopOpen(game) && !unheard)) return
  const buyable = canBuy(game, player)
  const open = buyable && (!game.mystery || clueForSale(game, player) !== undefined)
  return {
    price: CALL_PRICE, coins: spendable(game, player), open, ...buyable && !open && { none: true as const },
    ...buyable && !canBuyMission(game, player) && { mission: false as const },
    ...unheard && !active && { queued: true as const },
    ...active?.clue !== undefined && { active: bought(game, player, active.villager, active.clue) }
  }
}

function bought(game: Game, player: string, villager: string, ref: Ref) {
  // Det köpta samtalet säger den köpta meningen, som nu räknas som köpt.
  const { message, clip } = spokenClue(game, ref, player)
  return { villager, name: '', clue: message, hello: helloClip(villager), clip }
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
  // Läge B: efter Would you rather kommer resultatlistan och sedan menyn.
  if (game.mode === 'mini') return { ...game, wyr: undefined, done: [], summary: 'wyr' }
  const active = game.players.filter(p => !game.left.includes(p))
  // Efter introt spelas Would you rather, minispel 1.
  if (game.phase === 'intro' && context && !afterWyr && active.length >= 2) {
    // Presenteras först, och börjar när alla är redo (#1132). Testläget utan inkoppling går direkt in.
    return game.wired ? { ...game, ready: [], done: [] } : startFirst(game)
  }
  // Här lämnar gruppen platsen. Ett startat uppdrag skulle ha gjorts innan dess, ett ostartat ligger kvar.
  const next = { ...game, phase: PHASES[PHASES.indexOf(game.phase) + 1], pointing: undefined, done: [], timing: undefined, sorting: undefined, reaction: undefined, bet: undefined, letters: undefined, parcel: undefined, skating: undefined, race: undefined, drawing: undefined, drawingMatch: undefined, auction: undefined, earned: undefined, used: unshown(game.used), answers: undefined, hacks: undefined, missions: game.missions && withoutStarted(game.missions), ...game.accusations && { coins: payAccusers(game) } }
  if (next.phase === 'final') {
    // Efter ett extra minispel diskuteras inget igen: det går direkt att köpa en gissning.
    const stage = next.extra ? 'thinking' as const : 'discussion' as const
    const length = next.extra ? THINK_TIME : DISCUSSION_TIME
    return { ...next, minigame: undefined, series: undefined, finalClock: { stage, deadline: (context?.now ?? 0) + length } }
  }
  // Resultatlistan efter Would you rather kommer först, sedan vad som har hänt.
  return afterWyr && active.length >= 2 ? { ...next, summary: 'wyr', earned: game.earned } : arrive(next, context)
}

// Första varvet börjar också med auktionen (#897), efter skärmen med vad som har hänt (#946).
function leaveNews(game: Game, context?: RoundContext): Game {
  const next = { ...game, news: undefined, done: [] }
  const active = game.players.filter(p => !game.left.includes(p))
  const opening = active.length >= 2 ? openAuction(context?.auction ?? []) : undefined
  return opening ? { ...next, auction: { ...opening, opening: true } } : arrive(next, context)
}

// Utfallet, resultatlistan och vad som har hänt lämnas när alla anslutna har tryckt Klar, en skärm i taget (#760, #946).
function settleStep(game: Game, context?: RoundContext): Game {
  if (!(game.news || game.summary) || game.paused) return game
  const waiting = waitingFor(game, context)
  return waiting.length && waiting.every(p => game.done.includes(p)) ? leaveStep(game, context) : game
}

function leaveStep(game: Game, context?: RoundContext): Game {
  if (game.news) return leaveNews(game, context)
  if (game.summary === 'round') {
    if (!context) return game
    const after = leaveCharadeResult(game, context)
    // Ingen kvar som kan visa: minispelet är slut och utfallet visas.
    return after.series?.done ? { ...after, summary: 'outcome' } : after
  }
  const next = { ...game, done: [] }
  if (game.summary === 'outcome') return { ...next, summary: 'scores' }
  if (game.mode === 'mini') return playAgain(next) ?? toMenu(next)
  if (game.summary === 'wyr') return { ...next, summary: undefined, earned: undefined, news: true }
  // Efter listan börjar de tre minuterna efter minispelet (#322), och tipsen delas ut.
  return context ? { ...dealTips(next, WAIT_TIME), summary: undefined, wait: { after: true, deadline: context.now + WAIT_TIME } } : { ...next, summary: undefined }
}

const leaveOpening = (game: Game, context?: RoundContext): Game => ({ ...arrive(game, context), auction: undefined, done: [] })

// Vid ankomsten till en plats går man direkt till ”Snart minispel”. Ensam kvar finns inget minispel att förbereda.
function arrive(game: Game, context?: RoundContext): Game {
  const active = game.players.filter(p => !game.left.includes(p))
  if (context && game.phase.startsWith('round-') && active.length >= 2) return { ...game, wait: undefined, ready: [] }
  return { ...game, minigame: undefined, series: undefined }
}

// Ett slumpat minispel på sista platsen (#312). Det går direkt till ”Snart minispel”.
function extraMinigame(game: Game, active: string[]): Game | undefined {
  if (active.length < 2) return
  const order = [...game.order ?? orderFor(game.places ?? sampleCatalogue.packs[0]!.places.slice(1))]
  order[8] = drawExtra(game, active.length)
  // Det som hör till förra gången på platsen tas bort, så att samtal och misstankar går att göra igen utan att betalas två gånger.
  const calls = game.calls && Object.fromEntries(Object.entries(game.calls).filter(([, call]) => !call.done || call.phase !== 'round-10'))
  const missionBought = game.missionBought && Object.fromEntries(Object.entries(game.missionBought).filter(([, phase]) => phase !== 'round-10'))
  return { ...game, phase: 'round-10', order, extra: true, solved: undefined, sealed: undefined, finalClock: undefined, done: [], ready: [], overrides: undefined,
    pointing: undefined, minigame: undefined, series: undefined, timing: undefined, sorting: undefined, reaction: undefined, bet: undefined, letters: undefined, parcel: undefined,
    race: undefined, warmed: undefined, drawing: undefined, drawingMatch: undefined, earned: undefined, used: undefined, answers: undefined, hacks: undefined, skipped: undefined, calls, missionBought,
    accusations: game.accusations?.filter(a => a.phase !== 'round-10') }
}

// Det som tas bort när någon lämnar, och som läggs tillbaka när hen kommer tillbaka.
type Kept = { coins?: number, advantages?: Advantage[], missions?: NonNullable<Game['missions']>[string], hack?: NonNullable<Game['hacks']>[string] }

function returnPlayer(game: Game, player: string): Game | undefined {
  if (!game.left.includes(player)) return
  const { [player]: stash, ...away } = game.away ?? {}
  const back: Game = { ...game, left: game.left.filter(p => p !== player), away }
  if (!stash) return back
  const { phase, coins, advantages, missions, hack } = stash
  const moved = phase !== game.phase
  return {
    ...back,
    ...coins !== undefined && { coins: { ...game.coins, [player]: coins } },
    ...advantages && { advantages: { ...game.advantages, [player]: advantages } },
    // Platsen har lämnats: ett startat uppdrag hann inte utföras, och en hackning gäller bara sin plats.
    ...missions && { missions: { ...game.missions, ...moved ? withoutStarted({ [player]: missions }) : { [player]: missions } } },
    ...hack && !moved && { hacks: { ...game.hacks, [player]: hack } }
  }
}

function removePlayer(game: Game, player: string, now = 0): Game {
  const waiting = [game.nextHacks?.[player]?.advantage, game.nextPoint?.by === player ? game.nextPoint.advantage : undefined].flatMap(a => a ? [a] : [])
  const nextHacks = game.nextHacks && { ...game.nextHacks }
  delete nextHacks?.[player]
  const owned = waiting.length ? [...game.advantages?.[player] ?? [], ...waiting] : game.advantages?.[player]
  const kept = { at: now, phase: game.phase, coins: game.coins?.[player], advantages: owned, missions: game.missions?.[player], hack: game.hacks?.[player] }
  const without = (list: string[]) => list.filter(p => p !== player)
  const coins = { ...game.coins }
  delete coins[player]
  const advantages = game.advantages && { ...game.advantages }
  delete advantages?.[player]
  const hacks = game.hacks && { ...game.hacks }
  delete hacks?.[player]
  const missions = game.missions && { ...game.missions }
  delete missions?.[player]
  // En tur som inte har börjat tas över av en annan (syncMatch).
  return settle({ ...game, coins, ...advantages && { advantages }, ...hacks && { hacks }, ...nextHacks && { nextHacks }, ...game.nextPoint?.by === player && { nextPoint: undefined }, ...missions && { missions }, ...game.drawing && { drawing: game.drawing.map(turn => turn.stage === 'waiting' ? turn : leaveTurn(turn, player)) }, left: [...game.left, player], away: { ...game.away, [player]: kept }, done: without(game.done), starters: without(game.starters) })
}

// TV:ns val gäller hela spelet och kräver ingen omröstning bland spelarna.
function hostAction(game: Game, command: Extract<Command, { type: 'host' }>, context?: RoundContext): Game | undefined {
  if (game.phase === 'lobby') return
  if (command.action === 'pick') return context && pickMinigame(game, command.minigame, context)
  // Fel val går att ångra tills spelet har börjat.
  if (command.action === 'menu') return game.pick && game.ready && !game.paused ? toMenu(game) : undefined
  // Valen före ett spel (#1288): kortare spel, och vilka som ritar eller visar.
  if (command.action === 'short') return context && toggleShort(game, context)
  if (command.action === 'actor') return context && command.seat !== undefined ? toggleActor(game, command.seat, context) : undefined
  // Alven har pratat klart: alla går vidare utan att trycka Klar.
  if (command.action === 'introdone') return game.phase === 'intro' && !game.ready && !game.paused && !game.wyr && !game.summary ? advance(game, context) : undefined
  if (command.action === 'pause') return game.paused || timed(game) ? undefined : { ...game, paused: true, starters: [] }
  if (command.action === 'resume') return game.paused ? { ...game, paused: false, starters: [] } : undefined
  if (command.action === 'restart') {
    return { ...newGame(), lastQuestionIds: game.lastQuestionIds, ...game.mode && { mode: game.mode } }
  }
  if (command.action === 'remove') {
    const { seat } = command
    const player = Number.isInteger(seat) ? game.players[seat! - 1] : undefined
    return player && !game.left.includes(player) ? removePlayer(game, player, context?.now) : undefined
  }
  // Mobilen är offline eller urladdad: TV:n stoppar tiden för just den nissen (#518).
  if (command.action === 'stop') {
    const player = Number.isInteger(command.seat) ? game.players[command.seat! - 1] : undefined
    return player && context ? stopSorting(game, player, context) : undefined
  }
  // Sorteringskampen (#521): TV:n väljer gruppstorlek och flyttar väntande deltagare före start.
  if (command.action === 'sortsize') return context && command.size !== undefined ? setSortingSize(game, command.size, context) : undefined
  if (command.action === 'sortmove') return context && command.seat !== undefined && command.to !== undefined ? moveWaiting(game, command.seat, command.to, context) : undefined
  if (command.action === 'sortredo') return context && command.seat !== undefined && command.to !== undefined ? redoSorting(game, command.seat, command.to, context) : undefined
  if (command.action === 'swap') return game.paused || !context ? undefined : swapPair(game, context.now)
  if (command.action === 'skip') {
    if (command.step === 'preparation') return skipPreparation(game, context)
    // Ett utslag i finalen går inte att hoppa över: då fick spelet ingen vinnare.
    if (game.timing?.utslag) return
    // Skippet gäller bara det steg TV:n visade (#620). Utanför finalen finns inget steg.
    if (command.step !== game.finalClock?.stage) return
    // TV:n hoppar över diskussionen, eller avslutar betänketiden och bedömer.
    if (finalOpen(game)) return game.finalClock?.stage === 'discussion' ? startThinking(game, context?.now ?? 0) : judge(game, true)
    if (game.news || game.summary) return leaveStep(game, context)
    if (game.wyr) return advance({ ...game, wyr: undefined }, context, true)
    // TV:ns hoppa över avslutar auktionen med de bud som finns.
    if (game.auction && !game.auction.resolved) {
      const sold = resolveAuction(game, game.auction)
      // Efter Would you rather finns inget resultat att stanna vid: TV:n går direkt till väntan före plats 2 (#897).
      return game.auction.opening ? leaveOpening(sold, context) : sold
    }
    if (game.wait) return endWait(game, context)
    if (timingActive(game)) return { ...game, timing: { ...game.timing!, finished: true } }
    if (sortingActive(game)) return skipSorting(game)
    if (reactionActive(game)) return { ...game, reaction: { ...game.reaction!, finished: true } }
    if (betActive(game)) return { ...game, bet: { ...game.bet!, finished: true } }
    if (lettersActive(game)) return skipLetters(game)
    if (parcelActive(game)) return skipParcel(game)
    if (skatingActive(game)) return skipSkating(game)
    if (raceActive(game)) return skipRace(game)
    // Hela matchen hoppas över: ingen vinner och ingen får någon pott.
    if (matchActive(game)) return payDrawing({ ...game, drawing: game.drawing!.map(turn => ({ ...turn, stage: 'finished' as const, deadline: undefined, frozen: undefined, away: undefined })) }, endMatch(game.drawingMatch!, game.left))
    const round = game.minigame
    // Hela minispelet hoppas över: i lagspel återstår inga omgångar och ingen får någon pott.
    return round && !round.finished
      // Poängen som hittills är tjänade delas ut.
      ? endCharades({ ...game, minigame: { ...round, finished: true } })
      : undefined
  }
}

// En mobil som inte svarar får inte stoppa sällskapet (#731): de anslutna som är redo spelar, är de färre än två går spelet vidare.
function skipPreparation(game: Game, context?: RoundContext): Game | undefined {
  if (!context || !game.ready || game.paused) return
  if (game.between) return releaseRound(game, context.now)
  const { ready } = connectedVotes(game, context.online)
  const cleared = { ...choosing(game) ? cancelPointing(game) : game, ready: undefined, overrides: undefined }
  if (ready.length >= 2) return startChosen(cleared, { ...context, online: ready })
  // Would you rather kan inte hoppas över här, utan börjar för alla.
  if (game.phase === 'intro' && game.mode !== 'mini') return startChosen(cleared, context)
  return game.mode === 'mini' ? toMenu(cleared) : { ...refundHacks(cleared), minigame: undefined, skipped: game.phase }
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

// Mobilen ser sitt eget lags tur. TV:n får dessutom alla teckningarna när lagen ritar samtidigt.
function drawingGameView(game: Game, turns: Turn[], player: string | undefined, now: number) {
  const match = game.drawingMatch
  const own = turns.find(turn => turn.drawer === player || !!player && !!turn.cards[player]) ?? turns[0]!
  if (!match) return drawingView(own, player, now)
  return {
    ...drawingView(own, player, now),
    ...player && { seat: game.players.indexOf(player) + 1 },
    match: matchView(match, own, game.players, player),
    ...player === undefined && match.teams.length > 1 && {
      boards: turns.map(turn => ({
        ...drawingView(turn, undefined, now), team: turn.team ?? 0,
        drawer: game.players.indexOf(turn.drawer) + 1, correct: turn.correct.map(p => game.players.indexOf(p) + 1),
        won: turn.won ?? []
      }))
    }
  }
}

function auctionView(game: Game, auction: Auction, player: string | undefined, now: number): NonNullable<GameView['auction']> {
  const seat = (p: string) => game.players.indexOf(p) + 1
  const own = player !== undefined && game.players.includes(player)
  const bid = own ? auction.bids.find(b => b.player === player) : undefined
  // Öppen budgivning: högsta budet per sak. `remaining` saknas när saken är såld.
  const sales = auction.war && winningBids(auction, p => !game.left.includes(p)).map(leader => {
    const clock = auction.war![leader.kind]
    const left = clock && (clock.frozen ?? Math.max(0, clock.closes - now))
    return { leader, ...left ? { remaining: left } : {} }
  })
  const mine = bid && sales?.find(sale => sale.leader.kind === bid.kind)
  return {
    ...sales && player === undefined && { war: sales.map(({ leader, ...time }) => ({ kind: leader.kind, seat: seat(leader.player), amount: leader.amount, ...time })) },
    items: auction.items,
    ...auction.opening && { opening: true },
    about: Object.fromEntries(auction.items.map(kind => [kind, ITEMS[kind].text])),
    resolved: auction.resolved !== undefined,
    acted: [...auction.bids.map(b => b.player), ...auction.passed].map(seat).sort((a, b) => a - b),
    // Buden visas bara på TV:n, och bara när alla har bjudit eller avstått.
    ...auction.resolved && player === undefined && {
      results: auction.bids.map(b => ({ seat: seat(b.player), kind: b.kind, amount: b.amount, won: auction.resolved!.some(w => w.player === b.player) }))
    },
    ...own && { me: { balance: game.coins?.[player] ?? 0, passed: auction.passed.includes(player), ...bid && { bid: { kind: bid.kind, amount: bid.amount } },
      ...mine && { war: { high: mine.leader.amount, leading: mine.leader.player === player, ...mine.remaining !== undefined && { remaining: mine.remaining } } } } }
  }
}

function guessOpen(game: Game) {
  // De extra minispelen har inga fria gissningar: nästa går att köpa efter minispelet.
  if (game.extra || game.mode === 'mini' || !game.phase.startsWith('round-')) return false
  const number = Number(game.phase.slice(6))
  // Före start och i förberedelsen ligger förra platsens avslutade minispel kvar. Det räknas inte.
  const notStarted = !!game.ready && !game.between || (!!game.wait && !game.wait.after)
  return number > GUESS_AFTER || (number === GUESS_AFTER && (game.skipped === game.phase || (!notStarted && (!!(game.bet ?? game.reaction ?? game.timing ?? game.sorting ?? game.letters ?? game.race ?? game.minigame)?.finished || game.parcel?.stage === 'done' || !!game.drawingMatch?.result))))
}

function finalOpen(game: Game) {
  return game.phase === 'final' && !game.winner && !game.solved
}

function attemptsLeft(game: Game, player: string) {
  // Efter en final utan rätt svar: en gissning per extra minispel, om man har råd.
  if (game.extra) return (game.coins?.[player] ?? 0) >= GUESS_PRICE ? 1 : 0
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
  return decide({ ...game, solved })
}

// Högst en vinnare: den rätta lösaren med mest tomtepengar. Lika högst avgörs av ett utslag, aldrig delad vinst.
function decide(game: Game): Game {
  const balance = (p: string) => game.coins?.[p] ?? 0
  const highest = Math.max(...game.solved!.map(balance))
  const [winner, ...tied] = game.solved!.filter(p => balance(p) === highest)
  if (winner === undefined) return game
  return tied.length ? { ...game, tiebreak: [winner, ...tied] } : { ...game, winner }
}

// Utslaget i finalen (#852): de lika spelar tills en ensam vinnare finns. Lika avgörs av ett nytt utslag i timing.ts,
// och här startas det nya när ingen var i tid. Den som blir ensam kvar har vunnit.
function syncUtslag(game: Game, context?: RoundContext): Game {
  if (!game.tiebreak || game.winner || !context) return game
  const timing = game.timing?.utslag ? game.timing : undefined
  const tied = game.tiebreak.filter(p => !game.left.includes(p))
  const best = timing?.finished ? timing.results!.filter(row => row.place === 1 && !row.late).map(row => row.player) : []
  const alone = [best, tied, timing?.participants ?? []].find(list => list.length === 1)
  if (alone) return { ...game, winner: alone[0], tiebreak: undefined, timing: undefined }
  if (!tied.length || (timing && !timing.finished)) return game
  return startUtslag(game, tied, context.now, context.child)
}

// Offentligt före bedömningen: vem som har förseglat och vem som väntas in. Aldrig något svar.
function finalView(game: Game, player: string | undefined, now: number): NonNullable<GameView['final']> {
  const active = game.players.filter(p => !game.left.includes(p))
  const seats = (test: (p: string) => boolean) => active.filter(test).map(p => game.players.indexOf(p) + 1)
  const closed = game.solved !== undefined
  const clock = game.finalClock && { stage: game.finalClock.stage, remaining: game.finalClock.frozen ?? Math.max(0, game.finalClock.deadline - now) }
  const view = {
    closed,
    ...game.extra && { price: GUESS_PRICE },
    ...game.tiebreak && { tiebreak: game.tiebreak.map(p => game.players.indexOf(p) + 1) },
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

function revealView(game: Game): NonNullable<GameView['reveal']> {
  const { culprit, item, place, motive } = game.mystery!.solution
  const name = game.mystery!.story ?? game.mystery!.event
  const told = explanation(name, culprit)
  return { culprit, item, place, motive, event: game.mystery!.event, ...told && { story: told, clip: losningId(name) } }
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
  return { culprit: [...NISSE_IDS], ...choices(game.mystery!) }
}

function choices(mystery: Mystery) {
  const pack = sampleCatalogue.packs.find(p => p.id === mystery.packId)!
  return { item: pack.items, place: pack.places, motive: mystery.plan[3].motives }
}

function wyrView(game: Game, wyr: Wyr, player?: string): NonNullable<GameView['wyr']> {
  const seat = (p: string) => game.players.indexOf(p) + 1
  const question = currentQuestion(wyr)
  const revealed = wyr.stage === 'reveal'
  return {
    question: wyr.index + 1, total: questionCount(wyr), questionId: wyr.questionIds?.[wyr.index], text: question.text, options: question.options, stage: wyr.stage,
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
  const spoken = narration(game)
  // Skämt och tips (#1108, #1115) går för sig: berättarens vanliga textruta är orörd och ingen ombeds vänta.
  const aside = spoken && game.quip?.clip === spoken ? game.quip : undefined
  const written = aside ? scripted(game) : spoken
  const seat = aside?.player === undefined ? undefined : game.players.indexOf(aside.player) + 1
  const tip = own && tipView(game, player, now)
  const seen: GameView = {
    ...game.mystery && game.mystery.tone !== 'traditional' && { tone: game.mystery.tone },
    ...names && { names },
    ...game.mystery && { nissar: NISSE_IDS.map(id => ({ id, name: NISSAR[id]!.namn })) },
    ...placeAt(game) && { place: placeAt(game) },
    ...player === undefined && { story: presentation(game), ...spoken && { narration: spoken } },
    ...written && { narrationText: narrationWords(written) },
    // Namnet sägs före repliken (#1108). TV:n skriver den som en liten rad.
    ...aside && { skamt: { text: narrationManuscript()[aside.clip]!, ...seat && { seat } } },
    ...aside && seat && player === undefined && { narration: [nameClip(names?.[seat - 1]), aside.clip].filter(Boolean).join('+') },
    ...!aside && spoken && spoken !== game.told && { narrating: true },
    phase: game.phase, paused: game.paused, players: remaining,
    // I lobbyn visar läget vilket val som är låst. Under spelet behövs det bara i läge B.
    ...game.mode && (game.mode === 'mini' || game.phase === 'lobby') && { mode: game.mode },
    // TV:n visar skridskobanan i helskärm även före start och på resultatet (#1140).
    ...!game.menu && (game.pick === 'skridskor' || game.pick === 'skridskolopp') && { bana: game.pick },
    ...game.menu && { menu: MENU.map(item => ({ ...item, open: (present?.length ?? remaining) >= item.players })) },
    ...game.extra && { extra: true },
    done: present ? game.done.filter(p => present.includes(p)).length : game.done.length, ...present && { present: present.length }, starters: game.starters.length, needed: Math.floor(remaining / 2) + 1,
    ...pointingView(game, player) && { pointing: pointingView(game, player) },
    ...game.ready && { preparation: {
      ...game.between && { round: game.between.round, rounds: game.between.rounds },
      // I skridskobanornas gemensamma uppställning (#1159) visar TV:n vilka som är klara.
      ...game.between && (game.skating || game.race) && { klara: awaited(game).flatMap(p => game.ready!.includes(p) ? [game.players.indexOf(p) + 1] : []).sort((a, b) => a - b) },
      ...own && game.advantages?.[player]?.some(a => a.kind === 'point') && noPoint(game) && { noPoint: noPoint(game) },
      ...own && game.advantages?.[player]?.some(a => a.kind === 'hacker') && noHack(game, player) && { noHack: noHack(game, player) },
      about: aboutMinigame(game, present?.length ?? remaining),
      ...game.second && !game.between && { round: 2, rounds: 2 },
      // Bara TV:n, och den som har lånat TV-kontrollen, får valen.
      ...player === undefined && setupView(game, present ?? game.players),
      missing: awaited(game).flatMap(p => game.ready!.includes(p) ? [] : [game.players.indexOf(p) + 1]).sort((a, b) => a - b),
      votes: game.overrides?.length ?? 0,
      voted: own && !!game.overrides?.includes(player),
      ready: own && (game.ready.includes(player) || !awaited(game).includes(player))
    } },
    ...!game.ready && !(game.wait && !game.wait.after) && !game.timing && !game.sorting && !game.reaction && !game.bet && !game.letters && !game.skating && !game.race && !game.parcel && game.minigame && { minigame: charadeView(game, game.minigame, player, now) },
    ...game.timing && { timing: timingView(game, game.timing, player, now) },
    ...game.sorting && { sorting: sortingView(game, game.sorting, player, now) },
    ...game.reaction && { reaction: reactionView(game.reaction, player, now, game.players) },
    ...game.bet && !(game.wait && !game.wait.after) && { bet: betView(game, game.bet, player, now, online) },
    ...game.letters && { letters: lettersView(game, game.letters, player, now) },
    ...game.parcel && { parcel: parcelView(game, game.parcel, player, now) },
    ...game.skating && { skating: skatingView(game, game.skating, player, game.between?.at ?? now) },
    ...game.race && { race: raceView(game, game.race, player, game.between?.at ?? now) },
    ...game.wait && { wait: { after: game.wait.after, remaining: game.wait.frozen ?? Math.max(0, game.wait.deadline - now) } },
    ...game.drawing && { drawing: drawingGameView(game, game.drawing, player, now) },
    ...game.wyr && { wyr: wyrView(game, game.wyr, player) },
    ...game.news && { news: true },
    // Sorten är redan sagd i larmet (#1122). Inget annat om mysteriet följer med.
    ...game.news && game.mystery && { handelse: game.mystery.event },
    ...game.summary && { summary: game.summary === 'wyr' ? 'scores' as const : game.summary },
    // Vilka som har tryckt Klar, så att spelbrädet kan visa vem som saknas (#1122).
    ...(game.news || game.summary || game.done.length > 0) && { doneSeats: game.done.map(p => game.players.indexOf(p) + 1).sort((a, b) => a - b) },
    ...resultView(game) && { result: resultView(game) },
    ...game.winner && { winner: game.players.indexOf(game.winner) + 1 },
    // Sanningen lämnar servern först när en vinnare är utsedd, och bara till TV:n (#128).
    ...player === undefined && game.winner && { reveal: revealView(game) },
    ...guessResults(game) && { guessResults: guessResults(game) },
    ...own && laterView(game, player) && { later: laterView(game, player) },
    ...own && game.mystery && { choices: choices(game.mystery) },
    ...own && alarmView(game) && { alarm: alarmView(game) },
    guessOpen: guessOpen(game),
    ...own && guessOpen(game) && { guess: guessView(game, player) },
    ...game.phase === 'final' && (!game.winner || game.solved) && { final: finalView(game, player, now) },
    ...own && game.mystery && game.phase !== 'lobby' && game.phase !== 'intro' && { framkommet: framkommet(game, player) },
    ...own && callView(game, player) && { call: callView(game, player) },
    ...own && game.mystery?.calls && heardClues(game, player).length && { clues: heardClues(game, player) },
    ...own && accuseView(game, player) && { accuse: accuseView(game, player) },
    ...own && game.advantages?.[player] && { advantages: game.advantages[player], targets: targets(game, player) },
    // Hur man kan slippa (#494, #557): bara för den det gäller.
    ...own && escapeView(game, player, now, online) && { escape: escapeView(game, player, now, online) },
    // Vad fördelen visade: bara för den som använde den, och bara före minispelet.
    ...own && game.answers?.[player] && { answer: answerView(game, player, game.answers[player]!) },
    ...own && game.missions?.[player] && { missions: game.missions[player].map(missionView) },
    ...own && game.mystery && game.phase !== 'lobby' && game.phase !== 'intro' && { framkommet: framkommet(game, player) },
    ...game.auction && { auction: auctionView(game, game.auction, player, now) },
    ...tip && { tip },
    // Målet är hemligt tills utfallet står i sammanställningen.
    ...own && game.hacks?.[player] && { hack: { seat: game.players.indexOf(game.hacks[player].target) + 1 } },
    ...own && { me: { done: game.done.includes(player), started: game.starters.includes(player), left: game.left.includes(player) } }
  }
  // Auktionsskärmen visar bara auktionen, inte platsens gamla minispel eller resultat (#946).
  // Likadant för resultatlistan, och väntan efter den: en sak i taget (#760).
  if (game.auction || game.summary === 'scores' || game.summary === 'wyr' || (game.wait?.after && !game.timing?.utslag)) {
    for (const key of MINIGAME_VIEWS) if (key !== 'result' || game.auction) delete seen[key]
  }
  // Menyn och förberedelsen visar inget av förra spelet.
  if (game.menu || (game.pick && game.ready && !game.between)) for (const key of MINIGAME_VIEWS) delete seen[key]
  // Den som hackar står över (#362) och ser inget av minispelet förrän det är slut.
  if (seen.hack && !game.summary) for (const key of MINIGAME_VIEWS) if (key !== 'result') delete seen[key]
  // Inför nästa runda visas bara Redo. Skridskokamerorna står kvar, så att man kan ställa upp sig.
  if (game.between) for (const key of MINIGAME_VIEWS) if (key !== 'skating' && key !== 'race') delete seen[key]
  return seen
}

const placeAt = (game: Game) => game.phase.startsWith('round-') ? game.places?.[Number(game.phase.slice(6)) - 2] : undefined

// Vad som har hänt ligger i spelboken från att det visats och spelet ut (#1126).
function alarmView(game: Game): GameView['alarm'] {
  const { mystery, phase } = game
  if (!mystery || phase === 'lobby' || phase === 'intro' || game.wyr || game.summary === 'wyr') return
  return { text: alarmText(mystery.reporter, mystery.plan[2].block), clip: larmId(mystery.reporter, mystery.story ?? mystery.event), event: mystery.event, ...mystery.story && { story: mystery.story } }
}

const MINIGAME_VIEWS = ['pointing', 'minigame', 'timing', 'sorting', 'reaction', 'bet', 'letters', 'skating', 'race', 'parcel', 'drawing', 'result'] as const
