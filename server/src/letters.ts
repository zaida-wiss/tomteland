import { randomInt } from 'node:crypto'
import type { GameView } from '@tomteland/shared'
import type { Game, RoundContext } from './engine.js'
import { POT_PER_PLAYER, prizes } from './pot.js'

// Bokstavsgröten: serverns regler. Alla får samma ord, kortast först, och egna blandade bokstäver.
// Rätt ordning avgörs här, och tiden kommer från `now`. Ordet lämnar aldrig servern medan spelet pågår.
export const LETTERS_TIME = 180000

/** Klippet bakom ljudknappen på mobilen. Säger aldrig svaret. */
export const lettersManuscript = (): Record<string, string> =>
  ({ 'bokstavsgroten-hjalp': 'Flytta på bokstäverna. Vilket ord ska det bli?' })

/** De 50 långa julorden för vuxna (ägaren 2026-12-23), se docs/specs/minispel/BOKSTAVSGROTEN_ORD.md. */
export const ADULT_WORDS: string[] = [
  'pepparkakshus',
  'julgransfot',
  'tomteverkstad',
  'luciatåg',
  'adventsljusstake',
  'julklappspapper',
  'pepparkaksdeg',
  'saffransbulle',
  'lussekatter',
  'julbordet',
  'julstrumpa',
  'snölykta',
  'snöbollskrig',
  'julgransplundring',
  'renskötare',
  'tomteluva',
  'granbarr',
  'julstjärna',
  'änglaspel',
  'julkalender',
  'adventskalender',
  'köttbullar',
  'prinskorv',
  'sillsallad',
  'rödbetssallad',
  'risgrynsgröt',
  'mandelgåva',
  'ischoklad',
  'marsipangris',
  'knäckformar',
  'hyacinter',
  'mistelband',
  'julgranskula',
  'glitterslinga',
  'klappsäck',
  'skorstenen',
  'paketsnöre',
  'lackstång',
  'julafton',
  'annandagen',
  'juldagsmorgon',
  'stjärngosse',
  'luciakrona',
  'skridskor',
  'vinterkängor',
  'snögubbe',
  'istappar',
  'norrsken',
  'vinternatt',
  'julkonsert'
]

export type Solved = { word: number, at: number }
/** `queue` är ord som återstår, i ordning, där första är det aktuella. `tiles` är blandningen för de ord spelaren har kommit till. */
export type LettersPlayer = { queue: number[], tiles: Record<number, string[]>, solved: Solved[] }
export type Result = { player: string, solved: number, place: number, amount: number }
export type Letters = {
  deadline: number, words: string[], players: Record<string, LettersPlayer>
  /** Tiden som återstår under paus. */
  frozen?: number
  finished?: boolean
  /** Placeringar och tomtepengar, när spelet är slut. */
  results?: Result[]
}
export type Command = { type: 'move', player: string, from: number, to: number } | { type: 'skip', player: string }
type Draw = (limit: number) => number

function shuffle<T>(items: T[], draw: Draw): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = draw(i + 1);
    [out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Blandar bokstäverna så att ordet aldrig ligger rätt från början. */
function scramble(word: string, draw: Draw): string[] {
  const tiles = shuffle([...word], draw)
  if (tiles.join('') === word) tiles.push(tiles.shift()!)
  return tiles
}

/** Stegvis ordning: kortast först. Inbördes ordning inom samma längd blandas. Inget fast antal ord. */
function stepwise(words: string[], draw: Draw): string[] {
  return shuffle(words, draw).sort((a, b) => a.length - b.length)
}

export function startLetters(players: string[], now: number, draw: Draw = randomInt, words: string[] = ADULT_WORDS): Letters {
  const ordered = stepwise(words, draw)
  // Bokstäverna blandas först när spelaren kommer till ordet, så att det som sparas hålls litet.
  const state = Object.fromEntries(players.map(player => [player, {
    queue: ordered.map((_, i) => i),
    tiles: { 0: scramble(ordered[0], draw) },
    solved: [],
  }]))
  return { deadline: now + LETTERS_TIME, words: ordered, players: state, finished: false }
}

const isIndex = (n: number, length: number) => Number.isInteger(n) && n >= 0 && n < length

export function play(game: Letters, command: Command, now: number): Letters | undefined {
  if (game.finished || now >= game.deadline) return
  const state = game.players[command.player]
  if (!state || state.queue.length === 0) return
  const [current, ...rest] = state.queue
  if (command.type === 'skip') {
    if (rest.length === 0) return
    return withPlayer(game, command.player, deal(game, { ...state, queue: [...rest, current] }))
  }
  const tiles = state.tiles[current]
  const { from, to } = command
  if (!isIndex(from, tiles.length) || !isIndex(to, tiles.length) || from === to) return
  const moved = [...tiles]
  const [tile] = moved.splice(from, 1)
  moved.splice(to, 0, tile)
  if (moved.join('') === game.words[current]) {
    return withPlayer(game, command.player, deal(game, { queue: rest, tiles: state.tiles, solved: [...state.solved, { word: current, at: now }] }))
  }
  return withPlayer(game, command.player, { ...state, tiles: { ...state.tiles, [current]: moved } })
}

// Ger bokstäver till det aktuella ordet, om spelaren inte redan har dem.
function deal(game: Letters, state: LettersPlayer): LettersPlayer {
  const [current] = state.queue
  if (current === undefined || state.tiles[current]) return state
  return { ...state, tiles: { ...state.tiles, [current]: scramble(game.words[current], randomInt) } }
}

function withPlayer(game: Letters, player: string, state: LettersPlayer): Letters {
  return { ...game, players: { ...game.players, [player]: state } }
}

/** Antal lösta ord per spelare, och tiden när spelaren löste sitt sista. Flest först, vid lika den som blev klar först. */
export function ranking(game: Letters): { player: string, solved: number, finishedAt?: number }[] {
  const rows = Object.entries(game.players).map(([player, state]) => ({
    player, solved: state.solved.length, finishedAt: state.solved.at(-1)?.at,
  }))
  const time = (row: { finishedAt?: number }) => row.finishedAt ?? Number.MAX_SAFE_INTEGER
  return rows.sort((a, b) => b.solved - a.solved || time(a) - time(b))
}

/** Slut när tiden är ute eller när alla aktiva spelare har lämnat sina ord. */
export function over(game: Letters, now: number, active: string[]): boolean {
  return now >= game.deadline || active.every(player => !game.players[player] || game.players[player].queue.length === 0)
}

/** TV:n (utan spelare) ser klockan och antal lösta ord, aldrig ord eller bokstäver. Spelaren ser sina egna bokstäver och lösta ord. */
export function view(game: Letters, player: string | undefined, now: number) {
  const remaining = Math.max(0, game.deadline - now)
  const counts = Object.fromEntries(Object.entries(game.players).map(([p, state]) => [p, state.solved.length]))
  const state = player === undefined ? undefined : game.players[player]
  if (!state) return { remaining, counts }
  const current = state.queue[0]
  return {
    remaining,
    counts,
    tiles: current === undefined ? [] : state.tiles[current],
    solved: state.solved.map(solved => game.words[solved.word]),
  }
}

export const lettersActive = (game: Game) => !!game.letters && !game.letters.finished

export function startLettersGame(game: Game, context: RoundContext): Game | undefined {
  const participants = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  if (!game.phase.startsWith('round-') || participants.length < 2) return
  return { ...game, ready: undefined, overrides: undefined, wait: undefined, minigame: undefined, letters: startLetters(participants, context.now) }
}

// Placeringar och tomtepengar. Den som inte löste något har inte klarat uppdraget och får inget.
function results(game: Letters): Result[] {
  const rows = ranking(game)
  const solvers = rows.filter(row => row.solved > 0)
  const prize = prizes(POT_PER_PLAYER * rows.length, solvers.length)
  const same = (a: typeof rows[number], b: typeof rows[number]) => a.solved === b.solved && a.finishedAt === b.finishedAt
  return rows.map(row => {
    const from = rows.findIndex(other => same(row, other))
    const tied = rows.filter(other => same(row, other)).length
    const sum = prize.slice(from, from + tied).reduce((total, value) => total + value, 0)
    // Delad placering delar lika. Det som blir över går till den första av dem.
    const amount = row.solved ? Math.floor(sum / tied) + (rows[from] === row ? sum % tied : 0) : 0
    return { player: row.player, solved: row.solved, place: from + 1, amount }
  })
}

function finish(game: Game, letters: Letters): Game {
  const result = results(letters)
  const coins = { ...game.coins }
  for (const { player, amount } of result) if (amount > 0) coins[player] = (coins[player] ?? 0) + amount
  return { ...game, coins, letters: { ...letters, finished: true, frozen: undefined, results: result } }
}

/** Efter varje kommando: tar bort den som har lämnat, fryser tiden under paus och avslutar när alla anslutna är klara. */
export function syncLetters(game: Game, context: RoundContext): Game {
  let { letters } = game
  if (!letters || letters.finished) return game
  if (Object.keys(letters.players).some(p => game.left.includes(p))) {
    letters = { ...letters, players: Object.fromEntries(Object.entries(letters.players).filter(([p]) => !game.left.includes(p))) }
  }
  if (game.paused) {
    return { ...game, letters: letters.frozen === undefined ? { ...letters, frozen: Math.max(0, letters.deadline - context.now) } : letters }
  }
  if (letters.frozen !== undefined) letters = { ...letters, deadline: context.now + letters.frozen, frozen: undefined }
  const waiting = Object.keys(letters.players).filter(p => context.online.includes(p))
  const nobodyLeft = !Object.keys(letters.players).length
  return nobodyLeft || (waiting.length && over(letters, context.now, waiting)) ? finish(game, letters) : { ...game, letters }
}

/** Tiden är ute. */
export function timeoutLetters(game: Game, context: RoundContext): Game | undefined {
  const letters = game.letters!
  return game.paused || letters.deadline > context.now ? undefined : finish(game, letters)
}

/** TV:ns Hoppa över: spelet avslutas med det som är löst. */
export const skipLetters = (game: Game): Game => finish(game, game.letters!)

/** Vyn i spelet. Spelare anges med platsnummer, och orden lämnar bara servern till den som har löst dem. */
export function lettersView(game: Game, letters: Letters, player: string | undefined, now: number): NonNullable<GameView['letters']> {
  const seat = (p: string) => game.players.indexOf(p) + 1
  const own = player !== undefined && letters.players[player] ? view(letters, player, now) as { tiles: string[], solved: string[] } : undefined
  return {
    remaining: letters.finished ? 0 : letters.frozen ?? Math.max(0, letters.deadline - now),
    finished: !!letters.finished,
    scores: letters.results
      ? letters.results.filter(r => !game.left.includes(r.player)).map(({ player, solved, place, amount }) => ({ seat: seat(player), solved, place, amount }))
      : Object.entries(letters.players).map(([p, state]) => ({ seat: seat(p), solved: state.solved.length })).sort((a, b) => a.seat - b.seat),
    ...own && { me: { tiles: own.tiles, solved: own.solved } }
  }
}
