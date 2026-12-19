import { randomInt } from 'node:crypto'
import type { MinigameView } from '@tomteland/shared'
import type { Game } from './engine.js'

export type RoundContext = {
  now: number
  online: string[]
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
    'charad-visa': 'Visa detta utan ord. Håll mobilen hemlig!',
    'charad-gissa': 'Gissa högt! Första rätta svaret vinner.',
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
  const deck = prompts[game.mystery?.tone ?? 'traditional'].filter(prompt => !played.includes(prompt))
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
    return { ...game, minigame: { ...round, frozen: Math.max(0, round.deadline - context.now) } }
  }
  if (!game.paused && round.frozen !== undefined) {
    const { frozen, ...rest } = round
    return { ...game, minigame: { ...rest, participants, deadline: context.now + frozen } }
  }
  return participants.length === round.participants.length ? game : { ...game, minigame: { ...round, participants } }
}

const reward = 1

export function award(game: Game, player: string, seat: number, context: RoundContext): Game | undefined {
  const round = game.minigame
  if (!round || round.finished || round.deadline <= context.now || round.actor !== player || !Number.isInteger(seat)) return
  const winner = game.players[seat - 1]
  if (!winner || player === winner || !round.participants.includes(winner) ||
      !context.online.includes(winner) || game.left.includes(winner)) return
  return {
    ...game,
    minigame: { ...round, finished: true, winner: seat },
    coins: { ...game.coins, [winner]: (game.coins?.[winner] ?? 0) + reward }
  }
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
