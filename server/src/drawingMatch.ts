import { sharedPoints } from './timePoints.js'
import { randomInt } from 'node:crypto'
import { startTurn, type Turn } from './drawing.js'

// Rita-gissa som ren logik: omgångarna, vem som ritar, lagen när man är många och vad det ger. Turen finns i drawing.ts.

/** Väntan efter en omgång, innan nästa börjar eller spelet är slut. */
export const BETWEEN_TIME = 10000
// Sex omgångar (#1011).
const ROUNDS = 6
/** Upp till så många i laget turas om i fast ordning. Fler lottas. */
const IN_ORDER = 6

/** Val före spelet (#1288). `times`: så många gånger var och en ska rita. `actors`: bara de ritar. */
export type Options = { times?: number, short?: boolean, actors?: string[], waited?: string[] }

export type Match = {
  /** Antal omgångar. Saknas i spel som sparades före #1288. */
  rounds?: number
  /** Valda ritare (#1288). Saknas när alla ritar. */
  actors?: string[]
  /** De som inte fick rita förra gången går först. */
  waited?: string[]
  /** Ett lag, alltså alla, upp till 10 spelare. Två över 10 och tre över 20: de ritar samtidigt. */
  teams: string[][]
  round: number
  /** De som har ritat, en gång per gång. */
  drawn: string[]
  /** Poäng per spelare. Blir tomtepengar när spelet är slut. */
  points: Record<string, number>
  result?: { payouts: Record<string, number> }
}

export type MatchState = { match: Match, turns: Turn[], used: string[] }
type Draw = (limit: number) => number
type Context = { online: string[], child?: string[], draw?: Draw }

export function splitTeams(players: string[], draw: Draw = randomInt, actors?: string[]): string[][] {
  const wanted = players.length > 20 ? 3 : players.length > 10 ? 2 : 1
  // Valda ritare (#1288) sprids över lagen, och det blir aldrig fler lag än ritare.
  const count = actors ? Math.max(1, Math.min(wanted, actors.length)) : wanted
  if (count === 1) return [[...players]]
  const shuffled = (list: string[]) => {
    const deck = [...list]
    for (let i = deck.length - 1; i > 0; i--) {
      const j = draw(i + 1)
      ;[deck[i], deck[j]] = [deck[j]!, deck[i]!]
    }
    return deck
  }
  const deck = actors ? [...shuffled(players.filter(p => actors.includes(p))), ...shuffled(players.filter(p => !actors.includes(p)))] : shuffled(players)
  return Array.from({ length: count }, (_, team) => deck.filter((_, i) => i % count === team))
}

// Den som ritat minst, helst någon ansluten. I ett litet lag i fast ordning, annars lottas det.
function pickDrawer(team: string[], present: string[], drawn: string[], online: string[], draw: Draw, match: Match): string {
  const chosen = present.filter(p => match.actors?.includes(p))
  const able = chosen.length ? chosen : present
  const connected = able.filter(p => online.includes(p))
  const pool = connected.length ? connected : able
  const times = (player: string) => drawn.filter(p => p === player).length
  const least = Math.min(...pool.map(times))
  const fewest = pool.filter(p => times(p) === least)
  const waiting = fewest.filter(p => match.waited?.includes(p))
  const candidates = waiting.length ? waiting : fewest
  return team.length <= IN_ORDER ? candidates[0]! : candidates[draw(candidates.length)]!
}

// Turen för lag nummer `team`. Ett lag med färre än två kvar har ingen att gissa och står över.
function teamTurn(match: Match, team: number, used: string[], left: string[], context: Context): Turn | undefined {
  const members = match.teams[team]!
  const present = members.filter(p => !left.includes(p))
  if (present.length < 2) return
  const draw = context.draw ?? randomInt
  const drawer = pickDrawer(members, present, match.drawn, context.online, draw, match)
  const turn = startTurn(drawer, used, draw, present.filter(p => p !== drawer), context.child)
  return turn && { ...turn, team }
}

// Ger omgång nummer `round`. Är omgångarna slut, eller finns ingen att spela med, får man inget.
function roundFrom(match: Match, round: number, used: string[], left: string[], context: Context): MatchState | undefined {
  if (round >= (match.rounds ?? ROUNDS)) return
  const turns: Turn[] = []
  let words = used
  for (const team of match.teams.keys()) {
    const turn = teamTurn(match, team, words, left, context)
    if (!turn) continue
    turns.push(turn)
    words = [...words, turn.word]
  }
  if (!turns.length) return
  return { match: { ...match, round, drawn: [...match.drawn, ...turns.map(turn => turn.drawer)] }, turns, used: words }
}

export function startMatch(players: string[], used: string[], left: string[], context: Context, options: Options = {}): MatchState | undefined {
  const chosen = options.actors?.filter(p => players.includes(p))
  const actors = chosen?.length ? chosen : undefined
  const teams = splitTeams(players, context.draw ?? randomInt, actors)
  // Så många omgångar att varje ritare hinner (#1288).
  const largest = Math.max(...teams.map(team => (actors ? team.filter(p => actors.includes(p)) : team).length))
  const rounds = options.short ? ROUNDS : Math.max(ROUNDS, (options.times ?? 1) * largest)
  return roundFrom({ teams, round: 0, drawn: [], points: {}, rounds, ...actors && { actors }, ...options.waited?.length && { waited: options.waited } }, 0, used, left, context)
}

/** Ritaren lämnade innan hen var redo: en annan i laget tar över turen. */
export function replaceDrawer(match: Match, team: number, used: string[], left: string[], context: Context): { match: Match, turn: Turn, used: string[] } | undefined {
  const turn = teamTurn(match, team, used, left, context)
  // Den som lämnade ritade aldrig, så turen räknas inte.
  const gone = turn ? match.drawn.map(p => left.includes(p)).lastIndexOf(true) : -1
  return turn && { match: { ...match, drawn: [...match.drawn.filter((_, i) => i !== gone), turn.drawer] }, turn, used: [...used, turn.word] }
}

/** Nästa omgång, eller så är spelet slut. */
export function advanceMatch(match: Match, turns: Turn[], used: string[], left: string[], context: Context): MatchState {
  return roundFrom(match, match.round + 1, used, left, context) ?? { match: endMatch(match, left, turns), turns, used }
}

/** Poängen från alla omgångar blir tomtepengar (#1397). Den som har lämnat får inget. */
export function endMatch(match: Match, left: string[], turns: Turn[] = []): Match {
  const stays = match.teams.flat().filter(p => !left.includes(p))
  // Delat på de teckningar man hade chansen i, så att antalet turer inte ger fler poäng (#1242).
  const score = (player: string) => {
    const team = match.teams.find(members => members.includes(player))!
    // En teckning som avbröts för att de andra lämnade räknas inte för den som ritade.
    const broken = turns.some(turn => turn.drawer === player && !turn.correct.length && team.every(p => p === player || left.includes(p)))
    const drawn = match.drawn.filter(drawer => drawer === player).length - (broken ? 1 : 0)
    return sharedPoints(match.points[player] ?? 0, match.drawn.filter(drawer => team.includes(drawer) && drawer !== player).length, drawn)
  }
  return { ...match, result: { payouts: Object.fromEntries(stays.map(p => [p, score(p)])) } }
}

/** Vad en spelare får veta. Spelare anges med plats från 1 och lag med nummer från 0. */
export function matchView(match: Match, turn: Turn, players: string[], player?: string) {
  const seat = (p: string) => players.indexOf(p) + 1
  const team = match.teams.findIndex(members => player !== undefined && members.includes(player))
  return {
    turn: match.round + 1, turns: match.rounds ?? ROUNDS,
    drawer: seat(turn.drawer),
    correct: turn.correct.map(seat),
    won: turn.won ?? [],
    points: players.map(p => match.points[p] ?? 0),
    ...match.teams.length > 1 && { teams: match.teams.map(members => members.map(seat)), ...team >= 0 && { team } },
    ...match.result && { payouts: players.map(p => match.result!.payouts[p] ?? 0) }
  }
}
