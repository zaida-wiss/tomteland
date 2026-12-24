import { randomInt } from 'node:crypto'
import type { MinigameView, Tone } from '@tomteland/shared'
import type { Game } from './engine.js'
import type { Kind } from './auction.js'

export type RoundContext = {
  now: number
  online: string[]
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
}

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

export function startCharade(game: Game, context: RoundContext): Charade | undefined {
  const participants = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  if (!game.phase.startsWith('round-') || participants.length < 2) return
  const offset = game.minigame ? game.players.indexOf(game.minigame.actor) + 1 : 0
  const order = [...game.players.slice(offset), ...game.players.slice(0, offset)]
  const actor = order.find(p => participants.includes(p))!
  const played = game.minigame?.played ?? []
  // Den visande får barnfraser om hen har valt barn, annars spelets jargong. Ingen fras upprepas
  // i spelet så länge det finns oanvända kvar. När de är slut börjar det om, men aldrig med det nyss spelade.
  const all = context.child?.includes(actor) ? childPrompts : charadePrompts[game.mystery?.tone ?? 'family']
  const unused = all.filter(prompt => !played.includes(prompt))
  const deck = unused.length ? unused : all.filter(prompt => prompt !== played.at(-1))
  const prompt = deck[randomInt(deck.length)]
  return {
    actor, participants,
    prompt, played: [...played, prompt], deadline: context.now + countdownTime + readingTime + playTime, finished: false
  }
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

const reward = 1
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
  return {
    ...game,
    minigame: { ...rest, finished: true, winner: round.pick!.seat },
    coins: { ...game.coins, [winner]: (game.coins?.[winner] ?? 0) + reward }
  }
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

export function charadeView(game: Game, round: Charade, player: string | undefined, now: number): MinigameView {
  const total = round.finished ? 0 : round.frozen ?? Math.max(0, round.deadline - now)
  const visible = !game.paused && !round.finished
  return {
    actor: game.players.indexOf(round.actor) + 1,
    countdown: Math.max(0, total - playTime - readingTime),
    reading: Math.min(readingTime, Math.max(0, total - playTime)),
    remaining: Math.min(total, playTime),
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
    reward,
    ...round.winner && { winner: round.winner },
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
