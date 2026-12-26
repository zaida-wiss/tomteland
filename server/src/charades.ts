import { randomInt } from 'node:crypto'
import { prizes } from './pot.js'
import type { MinigameView, Tone } from '@tomteland/shared'
import type { Game } from './engine.js'
import { splitTeams, teamCount } from './teams.js'
import type { Kind } from './auction.js'
import { TRAITS } from './wyr.js'

export type RoundContext = {
  now: number
  online: string[]
  /** Sant när de byggda minispelen ska spelas på sina platser. Annars julcharader överallt. */
  wired?: boolean
  /** Slumpar ett tal från 0 till size - 1. Tester styr utfallet med den. */
  draw?: (size: number) => number
  /** Fördelarna som får säljas på nästa auktion (#491). Tom eller saknad: ingen auktion. */
  auction?: Kind[]
  // Spelare som har valt barn (#544). De får barnfraser i stället för jargongens.
  child?: string[]
}

export type Charade = {
  actor: string
  participants: string[]
  prompt: string
  played: string[]
  deadline: number
  frozen?: number
  finished: boolean
  winner?: number
  // Vald vinnare som medspelare kan protestera mot tills `until`.
  // Efter protest blir det en omröstning: `votes` har alla röster (protesten räknas som en röst mot).
  pick?: { seat: number, until: number, remaining?: number, votes?: Record<string, boolean> }
  // Efter protest: den som visade väljer igen före `retry`, och valet är slutgiltigt.
  retry?: number
  // Lagspel (#554): lagets index i `Teams.members`. Saknas i spel utan lag.
  team?: number
  // Kortare klocka än vanligt, i ett utslag (#511).
  time?: number
}

// Lagspel (#554): lagen slumpas vid start, omgångarna spelas ett lag i taget och poängen räknas per lag.
export type Teams = {
  members: string[][]
  // Två eller tre spelare (#577): ingen lagindelning, utan varje nisse är ett eget "lag" med egna poäng.
  solo?: boolean
  turns: number[]
  index: number
  scores: number[]
  shown: string[]
  // Utslag (#511): `turns` är då en omgång var för lagen som delar förstaplatsen.
  playoff?: boolean
  done?: boolean
  winners?: number[]
  // Utdelning per plats (0-baserat), satt när lagspelet är slut.
  payouts?: number[]
}

const potPerPlayer = 50

// Tre tolkningar som ägaren inte har beslutat än (#554). Var och en ändras på ett ställe:
// 1. Ordningen mellan lagen: lag 1, 2, 3, 1, 2, 3.
const turnOrder = (teams: number) => [0, 1].flatMap(() => Array.from({ length: teams }, (_, team) => team))
// 2. Ett lag med bara en kvar hoppar över sina omgångar, eftersom ingen kan gissa.
const minPresent = 2
// 3. Andelen räknas på lagets medlemmar vid start, så en lämnad spelares andel går förlorad.
//    (Ska de kvarvarande dela hela potten filtreras de lämnade bort här.)
const sharers = (members: string[]) => members

// Fraserna står i docs/specs/minispel/JULCHARADER_FRASER.md (godkända 2026-12-23, #552). Ändra båda.
export const charadePrompts: Record<Tone, string[]> = {
  family: ['Kasta en snöboll', 'Klä en julgran', 'Åka pulka', 'Öppna ett paket', 'Bygga en snögubbe', 'Baka pepparkakor', 'Tända ett adventsljus', 'Åka skridskor', 'Slå in ett paket', 'Hänga upp en julstrumpa', 'Dansa runt granen', 'Skotta snö', 'Dricka varm choklad', 'Bära hem en gran', 'Öppna en lucka i julkalendern', 'Göra en snöängel', 'Skriva önskelista till tomten', 'Knäcka en nöt', 'Rulla köttbullar', 'Lägga pussel', 'Klappa en ren', 'Sjunga i ett luciatåg', 'Smyga på tomten', 'Åka skidor', 'Ta på sig för många tröjor', 'Vänta på att få öppna paketen', 'Bygga ett pepparkakshus', 'Titta på tv i soffan med en filt', 'Skala en apelsin', 'Ta ett familjefoto framför granen'],
  traditional: ['En ren drar en tung släde', 'Hänga en stjärna i grantoppen', 'Doppa en pepparkaka i mjölk', 'Sätta en morotsnäsa på en snögubbe', 'Tomten klättrar upp ur skorstenen', 'Lucia går med ljus i håret', 'Röra i en stor grötgryta', 'Hitta mandeln i gröten', 'Ställa ut gröt till gårdstomten', 'Doppa bröd i julgrytan', 'Stöpa ljus', 'Hugga en gran i skogen', 'Åka släde med bjällror', 'Griljera en julskinka', 'Binda en krans av granris', 'Tomten delar ut klappar', 'Läsa ett julklappsrim', 'Koka knäck', 'Fläta en julgranskorg', 'Kasta ut granen på tjugondag Knut', 'Tomten kammar sitt skägg', 'Hänga upp en kärve till fåglarna', 'Baka lussekatter', 'Tända fyra ljus i adventsstaken', 'En stjärngosse tappar sin strut', 'Bära in ved till spisen', 'Spela julpsalm på orgel', 'Tomten läser en lång önskelista', 'Lägga in sill', 'Dansa långdans genom hela huset'],
  playful: ['Halka på en pepparkaka', 'Fånga en flygande julskinka', 'En ren nyser i tomtens skägg', 'En nisse trasslar in sig i julgransglitter', 'Bada i en skål med gröt', 'Tomten fastnar i skorstenen', 'En snögubbe får solsting', 'Dansa tango med en julgran', 'En nisse åker rutschkana i sås', 'Jaga en köttbulle som rullar iväg', 'En ren försöker köra bil', 'Tomten har glömt byxorna', 'Tugga knäck så att tänderna fastnar', 'Slå in en katt som inte vill', 'En nisse gömmer sig i en strumpa', 'Granen ramlar gång på gång', 'Låtsas gilla en ful julklapp', 'En pepparkaksgubbe rymmer från plåten', 'Tomten provar för små skor', 'Sjunga julsång med munnen full av lussekatt', 'En snögubbe letar efter sin näsa', 'Åka slalom på en ostbricka', 'En nisse kittlar tomten', 'Brottas med en julgransfot', 'En ren vill sova i din säng', 'Äta glögg med gaffel', 'Öppna ett paket med för mycket tejp', 'Tomten övar på sitt hoho', 'En nisse blåser upp en jättestor ballong', 'Äta julmat som smakar konstigt']
}

// Barn får egna, lättare fraser i alla jargonger (beslut 2026-12-23, #558).
export const childPrompts: string[] = ['Tomten', 'En ren', 'En snögubbe', 'En nisse som smyger', 'En katt', 'En pingvin', 'En isbjörn', 'En fågel som flyger', 'En hare som hoppar', 'En ängel', 'Kasta snöboll', 'En björn som sover', 'Åka tåg', 'Klappa en hund', 'Titta i ett paket', 'Äta gröt', 'Borsta tänderna', 'Sova', 'Frysa', 'Dansa', 'Rulla en stor snöboll', 'Baka en kaka', 'Blåsa ut ett ljus', 'Ta på sig mössa och vantar', 'Dricka saft', 'Fånga snöflingor', 'Bära ett tungt paket', 'Klä granen', 'Halka på isen', 'Vinka hejdå']

const allPrompts = [...new Set([...Object.values(charadePrompts).flat(), ...childPrompts])]

// Manus för förinspelade nissröster. Bara speltext som krävs för uppdraget, aldrig status.
export function charadeManuscript(): Record<string, string> {
  return {
    'charad-visa': 'Det är din tur. Utan att prata ska du få dina medspelare att gissa vad du gör.',
    'charad-gissa': 'Nu är det någon annans tur att göra charader. Försök gissa vad som händer.',
    ...Object.fromEntries(allPrompts.map((text, index) => [`charad-uppdrag-${index + 1}`, text]))
  }
}

function speech(round: Charade, player: string | undefined): string[] | undefined {
  if (!player || !round.participants.includes(player)) return
  if (player !== round.actor) return ['charad-gissa']
  return ['charad-visa', `charad-uppdrag-${allPrompts.indexOf(round.prompt) + 1}`]
}

// Nedräkning 3-2-1, sedan 10 sekunders läsning och en timer på 2 minuter.
const countdownTime = 3000
const readingTime = 10000
const playTime = 120000
// Ett utslag har sammanlagt högst så lång tid på klockan, delat lika mellan lagen.
const playoffTime = 60000

export function startCharade(game: Game, context: RoundContext): Charade | undefined {
  const participants = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  if (!game.phase.startsWith('round-') || participants.length < 2) return
  return prompted(game, inTurn(game, participants)[0], participants, context)
}

// Deltagarna i turordning: efter den som visade senast. Den utpekade går före turordningen och lotten (#493).
function inTurn(game: Game, participants: string[]): string[] {
  const offset = game.minigame ? game.players.indexOf(game.minigame.actor) + 1 : 0
  const order = [...game.players.slice(offset), ...game.players.slice(0, offset)].filter(p => participants.includes(p))
  const pointed = game.pointing?.target
  const first = pointed ? Math.max(0, order.indexOf(pointed)) : 0
  return [...order.slice(first), ...order.slice(0, first)]
}

// Ett uppdrag ur kortleken. Kortleken börjar om när uppdragen är slut, men aldrig med det nyss spelade.
function prompted(game: Game, actor: string, participants: string[], context: RoundContext, team?: number, time?: number): Charade {
  const played = game.minigame?.played ?? []
  // Den visande får barnfraser om hen har valt barn, annars spelets jargong. Ingen fras upprepas
  // i spelet så länge det finns oanvända kvar. När de är slut börjar det om, men aldrig med det nyss spelade.
  const all = context.child?.includes(actor) ? childPrompts : charadePrompts[game.mystery?.tone ?? 'family']
  const unused = all.filter(prompt => !played.includes(prompt))
  const deck = unused.length ? unused : all.filter(prompt => prompt !== played.at(-1))
  const prompt = deck[randomInt(deck.length)]
  return {
    actor, participants,
    prompt, played: [...played, prompt], deadline: context.now + countdownTime + readingTime + (time ?? playTime), finished: false,
    ...team !== undefined && { team },
    ...time !== undefined && { time }
  }
}

// Vid fyra spelare eller fler delas man in i lag och spelar två omgångar per lag, ett lag i taget (julcharader.md).
export function startCharades(game: Game, context: RoundContext): Game {
  const participants = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  // Lagen från en tidigare runda ska inte följa med till den här.
  if (!game.phase.startsWith('round-') || participants.length < 2) return { ...game, teams: undefined, minigame: undefined }
  const solo = !teamCount(participants.length)
  const members = solo ? inTurn(game, participants).map(p => [p]) : splitTeams(participants, undefined, stillsam(game))
  const turns = turnOrder(members.length)
  // Förra rundans minispel ligger kvar tills nu, så att inga fraser upprepas.
  return nextTurn({
    ...game,
    teams: { members, turns, index: 0, scores: members.map(() => 0), shown: [], ...solo && { solo } }
  }, context)
}

// Startar nästa omgång. Lag med färre än två kvar i spelet hoppar över sina omgångar. När alla är spelade betalas potten ut.
// Har laget tappat nätet pausas spelet i stället, så att omgången finns kvar när de är tillbaka.
function nextTurn(game: Game, context: RoundContext): Game {
  const teams = game.teams!
  const present = (team: number) => teams.members[team].filter(p => !game.left.includes(p))
  // Utan lag (#577) gissar alla övriga, så det räcker att den som visar och minst en till är kvar.
  const everyone = () => teams.members.flat().filter(p => !game.left.includes(p))
  const playable = (team: number) => teams.solo
    ? present(team).length > 0 && everyone().length >= minPresent : present(team).length >= minPresent
  let index = teams.index
  while (index < teams.turns.length && !playable(teams.turns[index])) index++
  if (index >= teams.turns.length) {
    // Utan lag delar de lika sin placering, utan utslag.
    const tied = teams.solo ? [] : leaders(teams).filter(playable)
    // Lika på förstaplatsen (#511): utslag bara mellan de lagen. De börjar lika, så totalen avgör.
    if (tied.length > 1) return nextTurn({ ...game, teams: { ...teams, turns: tied, index: 0, playoff: true } }, context)
    return payout({ ...game, teams: { ...teams, index, done: true } })
  }
  const team = teams.turns[index]
  const players = present(team)
  const guessers = teams.solo ? everyone() : players
  // Den som lottas visar inte två gånger i rad om laget har fler kvar. Lotten väljer bland de andra först.
  const online = players.filter(p => context.online.includes(p))
  const ready = online.length > 0 && guessers.filter(p => context.online.includes(p)).length >= minPresent
  const candidates = online.length ? online : players
  // Stillsamma (#556) lottas bara om ingen annan i laget som inte visat än är okej med att visa.
  const fresh = candidates.filter(p => !teams.shown.includes(p))
  const bold = fresh.filter(p => !stillsam(game)(p))
  const pool = bold.length ? bold : fresh.length ? fresh : candidates
  const pointed = game.pointing?.target
  const actor = pointed && candidates.includes(pointed) && !teams.shown.includes(pointed) ? pointed : pool[randomInt(pool.length)]
  // En omgång som börjar under paus, när den som visade lämnade, fryses direkt.
  return syncCharade({
    ...game,
    ...!ready && !game.paused && { paused: true, starters: [] },
    teams: { ...teams, index, shown: [...teams.shown, actor] },
    minigame: prompted(game, actor, guessers, context, team, teams.playoff ? Math.floor(playoffTime / teams.turns.length) : undefined)
  }, context)
}

// Stillsam är den som har 0 poäng för Extraversion i Would you rather (#555, #556). Saknas poäng är man okej med att visa.
const extraversion = TRAITS.indexOf('Extraversion')
const stillsam = (game: Game) => (player: string) => game.traits?.[player]?.[extraversion] === 0

// Efter varje omgång: lagets rätta gissning räknas, och nästa omgång startar eller potten delas ut.
export function advanceTeams(game: Game, context: RoundContext): Game {
  const teams = game.teams
  const round = game.minigame
  if (!teams || teams.done || !round?.finished || round.team === undefined) return game
  const scores = [...teams.scores]
  if (round.winner !== undefined) {
    scores[round.team]++
    // Utan lag får både den som visade och den som gissade rätt först ett poäng.
    if (teams.solo) scores[teams.members.findIndex(([player]) => player === game.players[round.winner! - 1])]++
  }
  return nextTurn({ ...game, teams: { ...teams, scores, index: teams.index + 1 } }, context)
}

// Lagen med flest poäng. I ett utslag jämförs bara lagen som är med i det.
function leaders(teams: Teams): number[] {
  const contenders = teams.playoff ? teams.turns : teams.members.map((_, team) => team)
  const top = Math.max(...contenders.map(team => teams.scores[team]))
  return contenders.filter(team => teams.scores[team] === top)
}

// Potten är 50 per deltagare vid start. Den delas lika mellan vinnarlagen och varje medlem får det nedåt avrundade beloppet.
// Lämnade spelare får ingen andel. Sker en gång, när alla omgångar är spelade.
function payout(game: Game): Game {
  const teams = game.teams!
  if (teams.solo) return placePayout(game, teams)
  const winners = leaders(teams)
  const pot = potPerPlayer * teams.members.flat().length
  const coins = { ...game.coins }
  const payouts = game.players.map(() => 0)
  for (const team of winners) {
    const members = teams.members[team]
    const share = Math.floor(pot / winners.length / sharers(members).length)
    for (const player of members) {
      const seat = game.players.indexOf(player)
      payouts[seat] = share
      if (!game.left.includes(player)) coins[player] = (coins[player] ?? 0) + share
    }
  }
  return { ...game, coins, teams: { ...teams, done: true, winners, payouts } }
}

// Utan lag (#577) delas potten efter placering, enligt Spelarantal. Delad placering delar lika.
// Den som har lämnat behåller sin placering men får inget.
function placePayout(game: Game, teams: Teams): Game {
  const prize = prizes(potPerPlayer * teams.members.length, teams.members.length)
  const coins = { ...game.coins }
  const payouts = game.players.map(() => 0)
  teams.members.forEach(([player], index) => {
    const above = teams.scores.filter(score => score > teams.scores[index]).length
    const tied = teams.scores.filter(score => score === teams.scores[index]).length
    const share = Math.floor(prize.slice(above, above + tied).reduce((sum, value) => sum + value, 0) / tied)
    if (game.left.includes(player)) return
    payouts[game.players.indexOf(player)] = share
    coins[player] = (coins[player] ?? 0) + share
  })
  return { ...game, coins, teams: { ...teams, done: true, winners: leaders(teams), payouts } }
}

export function syncCharade(game: Game, context: RoundContext): Game {
  const round = game.minigame
  if (!round || round.finished) return game
  const participants = round.participants.filter(p => !game.left.includes(p) &&
    (game.paused || round.frozen === undefined || context.online.includes(p)))
  if (!participants.includes(round.actor) || participants.length < 2) {
    return { ...game, minigame: { ...round, participants, finished: true } }
  }
  if (game.paused && round.frozen === undefined) {
    return {
      ...game,
      minigame: {
        ...round, frozen: Math.max(0, round.deadline - context.now),
        ...round.pick && { pick: { ...round.pick, remaining: Math.max(0, round.pick.until - context.now) } }
      }
    }
  }
  if (!game.paused && round.frozen !== undefined) {
    const { frozen, pick, ...rest } = round
    return {
      ...game,
      minigame: {
        ...rest, participants, deadline: context.now + frozen,
        ...pick && { pick: { seat: pick.seat, until: context.now + (pick.remaining ?? 0), votes: pick.votes } }
      }
    }
  }
  return participants.length === round.participants.length ? game : { ...game, minigame: { ...round, participants } }
}

const protestTime = 10000
const chooseTime = 15000

// När rundan avslutas av klockan: vid val efter protesttiden, annars när valtiden efter timern gått ut.
export function closesAt(round: Charade): number {
  return round.pick?.until ?? round.retry ?? round.deadline + chooseTime
}

function voters(round: Charade) {
  return round.participants.filter(p => p !== round.actor)
}

function rejected(votes: Record<string, boolean>) {
  const all = Object.values(votes)
  return all.filter(v => !v).length > all.filter(v => v).length
}

function finalize(game: Game, round: Charade, context: RoundContext): Game {
  const rest = { ...round, pick: undefined, retry: undefined }
  const winner = round.pick && game.players[round.pick.seat - 1]
  if (round.pick?.votes && rejected(round.pick.votes)) {
    return { ...game, minigame: { ...round, pick: undefined, retry: context.now + chooseTime } }
  }
  if (!winner) return { ...game, minigame: { ...rest, finished: true } }
  // En rätt gissning ger poäng, och utdelningen kommer först när alla omgångar är spelade.
  return { ...game, minigame: { ...rest, finished: true, winner: round.pick!.seat } }
}

export function timeout(game: Game, context: RoundContext): Game | undefined {
  const round = game.minigame
  if (!round || round.finished || game.paused || closesAt(round) > context.now) return
  return finalize(game, round, context)
}

// En protest startar en omröstning. Alla utom den som visade röstar, och protesten är första rösten mot.
export function protest(game: Game, player: string, context: RoundContext): Game | undefined {
  const round = game.minigame
  if (!round || round.finished || !round.pick || round.pick.votes || round.pick.until <= context.now ||
      !voters(round).includes(player)) return
  const pick = { ...round.pick, until: context.now + protestTime, votes: { [player]: false } }
  return { ...game, minigame: { ...round, pick } }
}

export function vote(game: Game, player: string, agree: boolean, context: RoundContext): Game | undefined {
  const round = game.minigame
  if (!round || round.finished || game.paused || !round.pick?.votes || round.pick.until <= context.now ||
      !voters(round).includes(player) || player in round.pick.votes) return
  const votes = { ...round.pick.votes, [player]: agree }
  const next = { ...game, minigame: { ...round, pick: { ...round.pick, votes } } }
  return voters(round).every(p => p in votes) ? finalize(next, next.minigame, context) : next
}

export function award(game: Game, player: string, seat: number, context: RoundContext): Game | undefined {
  const round = game.minigame
  if (!round || round.finished || round.pick || closesAt(round) <= context.now || round.actor !== player ||
      !Number.isInteger(seat)) return
  const winner = game.players[seat - 1]
  if (!winner || player === winner || !round.participants.includes(winner) ||
      !context.online.includes(winner) || game.left.includes(winner)) return
  if (round.retry !== undefined) return finalize(game, { ...round, pick: { seat, until: 0 } }, context)
  return { ...game, minigame: { ...round, pick: { seat, until: context.now + protestTime } } }
}

// Lagens delar i vyn: TV:n ser alla lag, och den egna mobilen ser sitt lag och poängen. Platserna är 1-baserade.
function lagView(game: Game, teams: Teams, player: string | undefined) {
  const own = player ? teams.members.findIndex(members => members.includes(player)) : -1
  return {
    ...teams.solo && { solo: true },
    teams: teams.members.map(members => members.map(p => game.players.indexOf(p) + 1)),
    scores: teams.scores,
    turn: Math.min(teams.index + 1, teams.turns.length),
    turns: teams.turns.length,
    ...own >= 0 && { team: own + 1 },
    ...teams.playoff && !teams.done && { playoff: teams.turns.map(team => team + 1) },
    ...teams.winners && { winners: teams.winners.map(team => team + 1) },
    ...teams.payouts && { payouts: teams.payouts }
  }
}

export function charadeView(game: Game, round: Charade, player: string | undefined, now: number): MinigameView {
  const total = round.finished ? 0 : round.frozen ?? Math.max(0, round.deadline - now)
  const visible = !game.paused && !round.finished
  const clock = round.time ?? playTime
  return {
    actor: game.players.indexOf(round.actor) + 1,
    countdown: Math.max(0, total - clock - readingTime),
    reading: Math.min(readingTime, Math.max(0, total - clock)),
    remaining: Math.min(total, clock),
    ...player && { spectator: !round.participants.includes(player) },
    finished: round.finished,
    ...!round.finished && !game.paused && total === 0 && { choosing: true },
    ...!round.finished && round.retry !== undefined && { choosing: true },
    ...round.pick && !round.finished && {
      pick: round.pick.seat,
      pickRemaining: round.pick.remaining ?? Math.max(0, round.pick.until - now),
      ...round.pick.votes && { voting: true },
      ...player && voters(round).includes(player) && (round.pick.votes
        ? !(player in round.pick.votes) && { canVote: true } : { protest: true })
    },
    ...round.winner && { winner: round.winner },
    ...game.teams && lagView(game, game.teams, player),
    ...player && !game.left.includes(player) && {
      balance: game.coins?.[player] ?? 0,
      seat: game.players.indexOf(player) + 1
    },
    ...visible && speech(round, player) && { speech: speech(round, player) },
    ...player === round.actor && visible && {
      prompt: round.prompt,
      guessers: round.participants.filter(p => p !== player).map(p => game.players.indexOf(p) + 1)
    }
  }
}
