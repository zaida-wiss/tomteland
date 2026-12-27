import { wordClip } from './drawing.js'
import { randomInt } from 'node:crypto'
import { PLAYOFF_TIME, startTurn, type Turn } from './drawing.js'

// Rita-gissa i lag (#505) som ren logik: lagen, turordningen och vinnaren. Turen själv finns i drawing.ts.

/** Lagspel från så här många (beslut 2026-12-23). Med två eller tre spelare spelas julcharader (#725). */
export const TEAM_PLAYERS = 4
/** Väntan efter en tur, innan nästa lag står på tur eller resultatet visas. */
export const BETWEEN_TIME = 10000
/** Vid ett rätt ord får var och en i laget, även den som ritar, så många tomtepengar direkt (#905). */
export const WORD_COINS = 50
// Sex omgångar (#1011): tre per lag vid två lag, två per lag vid tre.
const TURNS = 6

export type Match = {
  teams: string[][]
  /** Turens nummer från 0. Lagen ritar ett i taget: lag 1, 2, 3, 1, 2, 3, eller 1, 2, 1, 2, 1, 2. */
  turn: number
  /** De som redan har fått rita. */
  drawn: string[]
  /** Rätta ord per lag i avslutade turer. */
  scores: number[]
  /** Utslag (#511): lagen som delar förstaplatsen, i turordning. Turerna räknas då om från 0, en per lag. */
  playoff?: number[]
  /** Vinnande lag. Finns när matchen är slut. */
  result?: { winners: number[] }
}

export type MatchState = { match: Match, turn: Turn, used: string[] }
type Draw = (limit: number) => number

/** Två lag vid 4 och 5 spelare, tre från 6, slumpade så lika stora som möjligt. */
export function splitTeams(players: string[], draw: Draw = randomInt): string[][] {
  const deck = [...players]
  for (let i = deck.length - 1; i > 0; i--) {
    const j = draw(i + 1)
    ;[deck[i], deck[j]] = [deck[j]!, deck[i]!]
  }
  const count = players.length >= 6 ? 3 : 2
  return Array.from({ length: count }, (_, team) => deck.filter((_, i) => i % count === team))
}

// Den som ritar lottas i laget: helst en ansluten som inte har ritat än, sedan den som ritade för längst sedan.
// Lämnade ritar aldrig.
function pickDrawer(team: string[], drawn: string[], left: string[], online: string[], draw: Draw): string | undefined {
  const remaining = team.filter(p => !left.includes(p))
  const connected = remaining.filter(p => online.includes(p))
  const pool = connected.length ? connected : remaining
  const fresh = pool.filter(p => !drawn.includes(p))
  if (fresh.length) return fresh[draw(fresh.length)]
  return [...pool].sort((a, b) => drawn.lastIndexOf(a) - drawn.lastIndexOf(b))[0]
}

// Laget som har tur nummer `turn`.
const teamAt = (match: Match, turn = match.turn) => match.playoff ? match.playoff[turn]! : turn % match.teams.length

// Ger tur nummer `from`, eller nästa lag som har någon kvar. Är turerna slut får man inget.
function turnFrom(match: Match, from: number, used: string[], left: string[], online: string[], draw: Draw): MatchState | undefined {
  const turns = match.playoff?.length ?? TURNS
  for (let number = from; number < turns; number++) {
    const drawer = pickDrawer(match.teams[teamAt(match, number)]!, match.drawn, left, online, draw)
    const turn = drawer === undefined ? undefined : startTurn(drawer, used, draw)
    if (turn) return {
      match: { ...match, turn: number, drawn: [...match.drawn, turn.drawer] },
      turn: match.playoff ? { ...turn, time: Math.floor(PLAYOFF_TIME / turns) } : turn,
      used: [...used, turn.word]
    }
  }
}

export function startMatch(players: string[], used: string[], online: string[], draw: Draw = randomInt): MatchState | undefined {
  const teams = splitTeams(players, draw)
  const match = { teams, turn: 0, drawn: [], scores: teams.map(() => 0) }
  return turnFrom(match, 0, used, [], online, draw)
}

/** Ritaren lämnade innan hen var redo: en annan i laget tar över turen. */
export function replaceDrawer(match: Match, used: string[], left: string[], online: string[], draw: Draw = randomInt): MatchState | undefined {
  return turnFrom(match, match.turn, used, left, online, draw)
}

/** Efter en avslutad tur: orden räknas, och nästa lag står på tur eller så avgörs matchen. */
export function advanceMatch(match: Match, turn: Turn, used: string[], left: string[], online: string[], draw: Draw = randomInt) {
  const playing = teamAt(match)
  const scores = match.scores.map((score, team) => team === playing ? score + turn.solved.length : score)
  const counted = { ...match, scores }
  const next = turnFrom(counted, match.turn + 1, used, left, online, draw)
  if (next) return next
  // Flest rätta ord vinner. Lag utan någon kvar räknas inte, och i ett utslag bara lagen som är med i det.
  const present = match.teams.map(team => team.filter(p => !left.includes(p)))
  const contenders = scores.map((_, team) => team).filter(team => present[team]!.length && (match.playoff?.includes(team) ?? true))
  const best = Math.max(...contenders.map(team => scores[team]!))
  const winners = contenders.filter(team => scores[team] === best)
  // Lika på förstaplatsen (#511): utslag bara mellan dem. De börjar lika, så totalen avgör. Finns inga ord kvar delar de segern.
  if (winners.length > 1) {
    const playoff = turnFrom({ ...counted, playoff: winners }, 0, used, left, online, draw)
    if (playoff) return playoff
  }
  return { match: { ...counted, result: { winners } }, turn, used }
}

/** Medlemmarna i laget vars tur det är, utan dem som har lämnat. */
export const playingTeam = (match: Match, left: string[]) => match.teams[teamAt(match)]!.filter(p => !left.includes(p))

// Protest (#508): de anslutna i de andra lagen, alltså inte i laget som ritade.
const protesters = (match: Match, left: string[], online: string[]) =>
  match.teams.filter((_, team) => team !== teamAt(match)).flat().filter(p => !left.includes(p) && online.includes(p))

// Det går att protestera mot orden en gång, medan väntan efter turen går.
const protestOpen = (match: Match, turn: Turn) =>
  !match.result && turn.stage === 'finished' && !turn.votes && !turn.protested && turn.solved.length > 0

/** Någon i de andra lagen trycker på Protestera: väntan stannar tills alla i de andra lagen har röstat. */
export function protestTurn(match: Match, turn: Turn, player: string, left: string[], online: string[], now: number): Turn | undefined {
  if (!protestOpen(match, turn) || turn.deadline === undefined || turn.deadline <= now || !protesters(match, left, online).includes(player)) return
  return { ...turn, deadline: undefined, frozen: undefined, votes: {} }
}

/** En röst: platserna i turens lista för de ord som inte ska räknas. Ingen är också en röst. */
export function voteTurn(match: Match, turn: Turn, player: string, words: number[], left: string[], online: string[]): Turn | undefined {
  if (!turn.votes || player in turn.votes || !protesters(match, left, online).includes(player)) return
  if (!words.every(word => Number.isInteger(word) && word >= 0 && word < turn.solved.length)) return
  return { ...turn, votes: { ...turn.votes, [player]: [...new Set(words)] } }
}

/** När alla anslutna har röstat stryks de ord som mer än hälften är emot. Frånkopplade stoppar inte de andra. */
export function tallyProtest(match: Match, turn: Turn, left: string[], online: string[]): Turn {
  const votes = turn.votes
  const voters = protesters(match, left, online)
  if (!votes || !voters.every(p => p in votes)) return turn
  const solved = turn.solved.filter((_, word) => voters.filter(p => votes[p]!.includes(word)).length * 2 <= voters.length)
  return { ...turn, solved, votes: undefined, protested: true }
}

/** Protesten som mottagaren ser den. Orden får bara den som har en röst kvar. */
export function protestView(match: Match, turn: Turn, left: string[], online: string[], player?: string) {
  const voters = protesters(match, left, online)
  const mine = player !== undefined && voters.includes(player)
  if (turn.votes) return {
    active: true as const, votesLeft: voters.filter(p => !(p in turn.votes!)).length,
    ...mine && !(player! in turn.votes) && { words: turn.solved, clips: turn.solved.map(wordClip) }
  }
  if (!protestOpen(match, turn)) return
  return { ...mine && { can: true as const } }
}

/** Vad en spelare får veta om lagen. Spelare anges med plats från 1. */
export function matchView(match: Match, turn: Turn, players: string[], left: string[], player?: string) {
  const playing = teamAt(match)
  const mine = match.teams.findIndex(team => player !== undefined && team.includes(player))
  return {
    teams: match.teams.map(team => team.filter(p => !left.includes(p)).map(p => players.indexOf(p) + 1)),
    team: playing,
    drawer: players.indexOf(turn.drawer) + 1,
    scores: match.scores.map((score, team) => !match.result && team === playing ? score + turn.solved.length : score),
    ...mine >= 0 && { mine },
    ...match.playoff && { playoff: match.playoff },
    ...match.result && { result: match.result }
  }
}
