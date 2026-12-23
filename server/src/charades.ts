import { randomInt } from 'node:crypto'
import type { MinigameView } from '@tomteland/shared'
import type { Game } from './engine.js'
import type { Kind } from './auction.js'

export type RoundContext = {
  now: number
  online: string[]
  /** Fördelarna som får säljas på nästa auktion (#491). Tom eller saknad: ingen auktion. */
  auction?: Kind[]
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

const prompts = {
  family: ['Kasta en snöboll', 'Klä en julgran', 'Åka pulka', 'Öppna ett paket', 'Bygga en snögubbe'],
  traditional: ['En ren drar en tung släde', 'Hänga en stjärna i grantoppen', 'Doppa en pepparkaka i mjölk',
    'Sätta en morotsnäsa på en snögubbe', 'Tomten klättrar upp ur skorstenen'],
  playful: ['Halka på en pepparkaka', 'Fånga en flygande julskinka', 'En ren nyser i tomtens skägg',
    'En nisse trasslar in sig i julgransglitter', 'Bada i en skål med gröt']
}

const allPrompts = Object.values(prompts).flat()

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
  // Kortleken börjar om när uppdragen är slut, men aldrig med det nyss spelade.
  const all = prompts[game.mystery?.tone ?? 'family']
  const used = [...played.slice(played.length - played.length % all.length), ...played.slice(-1)]
  const deck = all.filter(prompt => !used.includes(prompt))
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
