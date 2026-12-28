import { randomInt } from 'node:crypto'
import type { GameView } from '@tomteland/shared'
import type { Game, RoundContext } from './engine.js'
import { POT_PER_PLAYER, prizes } from './pot.js'

// Bokstavsgröten: serverns regler. Alla får samma ord, kortast först, och egna blandade bokstäver.
// Rätt ordning avgörs här, och tiden kommer från `now`. Ordet lämnar aldrig servern medan spelet pågår.
/** En enda gång: så många ord man hinner på sex minuter (ägaren 2026-12-25 och 2026-12-28). */
export const LETTERS_TIME = 360000

/** Barn som fastnar (#550): första bokstaven efter 20 sekunder på samma ord, sedan en till var tionde sekund. */
const HELP_FIRST = 20000
const HELP_NEXT = 10000

/** Så länge utan en enda rätt placerad bokstav innan nästa rätta får gul ram (#793). */
const STUCK = 60000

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

/** Barnorden, fyra av varje längd väljs per spel (ägaren 2026-12-23, se docs/specs/minispel/BOKSTAVSGROTEN_ORD.md). */
export const CHILD_WORDS: Record<number, string[]> = {
  2: ['is', 'te', 'hö', 'by', 'tå'],
  3: ['snö', 'jul', 'ren', 'gås', 'mys', 'hej', 'ugn', 'lax', 'hus', 'röd'],
  4: ['gran', 'ljus', 'kaka', 'säck', 'kola', 'skål', 'bock', 'sång', 'glad', 'varm', 'sylt', 'korv'],
  5: ['tomte', 'nisse', 'paket', 'klapp', 'knäck', 'lucia', 'godis', 'skida', 'släde', 'pulka', 'glögg', 'stall', 'kanel', 'ängel', 'bulle', 'skägg'],
}

/** De 20 korta meningarna för vuxna (ägaren 2026-12-23). */
export const ADULT_SENTENCES: string[] = [
  'Tomten äter gröt',
  'Renen har röd nos',
  'Vi klär granen',
  'Snön faller tyst',
  'Nissen gömmer sig',
  'Glöggen är varm',
  'Katten äter glitter',
  'Mormor bakar bullar',
  'Alla sjunger högt',
  'Vem tog skinkan?',
  'Granen barrar redan',
  'Julen är här',
  'Tomten snarkar högt',
  'Släden är full',
  'Vi öppnar paket',
  'Farfar somnade först',
  'Knäcken fastnade',
  'Nissen stal osten',
  'Ljusen brinner',
  'Tomten dansar'
]

/** Tar `count` meningar utan återläggning. Listan cyklas om först när den är slut. */
export function drawSentences(count: number, draw: Draw = randomInt): string[] {
  const out: string[] = []
  while (out.length < count) out.push(...shuffle(ADULT_SENTENCES, draw))
  return out.slice(0, count)
}

// Fyra av varje längd från två till fem bokstäver, kortast först. Väljs en gång per spel, så att alla barn får samma ord.
function pickChildWords(draw: Draw): string[] {
  const picked = [2, 3, 4, 5].flatMap(length => shuffle(CHILD_WORDS[length], draw).slice(0, 4))
  return stepwise(picked, draw)
}

// Vuxnas följd: efter vart femte långa ord kommer nästa mening. Meningarnas index ligger efter orden.
function adultOrder(wordCount: number, sentenceCount: number): number[] {
  const order: number[] = []
  let sentence = 0
  for (let i = 0; i < wordCount; i++) {
    order.push(i)
    if ((i + 1) % 5 === 0 && sentence < sentenceCount) order.push(wordCount + sentence++)
  }
  return order
}

export type Solved = { word: number, at: number }
/**
 * `queue` är ord som återstår, i ordning, där första är det aktuella. `tiles` är blandningen i raden överst för de ord
 * spelaren har kommit till, och ligger still. `boards` säger vilken bokstav (plats i raden) som ligger i varje ruta (#794).
 */
export type LettersPlayer = { child?: true, queue: number[], tiles: Record<number, string[]>, boards?: Record<number, Board>, solved: Solved[],
  /** När ordet började eller en bokstav senast kom på rätt plats. */
  since?: number
  /** Rutan som har gul ram, om någon. */
  hint?: number
  /** Bara barn: när hjälpen lägger nästa bokstav. */
  nextHelp?: number
  /** Rutorna som hjälpen har fyllt, per ord. De bokstäverna sitter fast. */
  locked?: Record<number, number[]>
}
type Board = (number | null)[]
export type Result = { player: string, solved: number, place: number, amount: number }
export type Letters = {
  deadline: number, words: string[], sentences: string[], childWords: string[], players: Record<string, LettersPlayer>
  /** Tiden som återstår under paus. */
  frozen?: number
  finished?: boolean
  /** Placeringar och tomtepengar, när spelet är slut. */
  results?: Result[]
}
export type Command = { type: 'move', player: string, from: number, to: number | null } | { type: 'skip', player: string }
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

/** Ord i ett objekt: en mening är flera delar, ett långt ord är en. Skiljetecken räknas inte. */
export function parts(text: string): string[] {
  return text.toLowerCase().replace(/[^\p{L} ]/gu, '').split(' ')
}

const flat = (text: string) => parts(text).join('')
const groupLengths = (text: string) => parts(text).map(part => part.length)

// Vilket ord ett läge (tecken) tillhör. Ett drag får bara flytta inom samma ord.
function groupOf(lengths: number[], index: number): number {
  let start = 0
  for (let group = 0; group < lengths.length; group++) {
    if (index < start + lengths[group]) return group
    start += lengths[group]
  }
  return -1
}

// Blandar varje ord i ett objekt för sig, så att orden står kvar på sina platser.
function scrambleItem(text: string, draw: Draw): string[] {
  return parts(text).flatMap(part => scramble(part, draw))
}

// Det som spelaren har i sin kö: barnord för barn, annars vuxenord och meningar (index från words.length).
function itemOf(game: Letters, state: LettersPlayer, index: number): string {
  if (state.child) return game.childWords[index]
  return index < game.words.length ? game.words[index] : game.sentences[index - game.words.length]
}

/** Ordet, eller meningen, som spelaren har just nu. Bara för servern och testerna. */
export function currentWord(game: Letters, player: string): string | undefined {
  const state = game.players[player]
  const current = state?.queue[0]
  return current === undefined ? undefined : itemOf(game, state, current)
}

/** Stegvis ordning: kortast först. Inbördes ordning inom samma längd blandas. Inget fast antal ord. */
function stepwise(words: string[], draw: Draw): string[] {
  return shuffle(words, draw).sort((a, b) => a.length - b.length)
}

export function startLetters(players: string[], now: number, draw: Draw = randomInt, words: string[] = ADULT_WORDS, child: string[] = [], sentences: string[] = []): Letters {
  const ordered = stepwise(words, draw)
  const childWords = child.length ? pickChildWords(draw) : []
  const adult = adultOrder(ordered.length, sentences.length)
  const base = { deadline: now + LETTERS_TIME, words: ordered, sentences, childWords, finished: false }
  // Bokstäverna blandas först när spelaren kommer till ordet, så att det som sparas hålls litet.
  const state = Object.fromEntries(players.map(player => {
    const isChild = child.includes(player)
    const queue = isChild ? childWords.map((_, i) => i) : adult
    return [player, deal({ ...base, players: {} }, begin({ ...isChild && { child: true as const }, queue, tiles: {}, solved: [] }, now), draw)]
  }))
  return { ...base, players: state }
}

const isIndex = (n: number, length: number) => Number.isInteger(n) && n >= 0 && n < length

export function play(game: Letters, command: Command, now: number): Letters | undefined {
  if (game.finished || now >= game.deadline) return
  const state = game.players[command.player]
  if (!state || state.queue.length === 0) return
  const [current, ...rest] = state.queue
  if (command.type === 'skip') {
    if (rest.length === 0) return
    return withPlayer(game, command.player, deal(game, begin({ ...state, queue: [...rest, current] }, now)))
  }
  const tiles = state.tiles[current]
  const { from, to } = command
  if (!isIndex(from, tiles.length) || (to !== null && !isIndex(to, tiles.length))) return
  const board = boardOf(state, current)
  // Ett drag som inte ändrar något: bokstaven ligger redan där, eller ligger redan kvar i raden.
  if (board.indexOf(from) === (to ?? -1)) return
  // Det hjälpen har lagt sitter fast: varken bokstaven eller rutan går att ändra (#550).
  const locked = state.locked?.[current] ?? []
  if (locked.includes(board.indexOf(from)) || (to !== null && locked.includes(to))) return
  const lengths = groupLengths(itemOf(game, state, current))
  if (to !== null && groupOf(lengths, from) !== groupOf(lengths, to)) return
  // En bokstav som redan låg i rutan går tillbaka till sin plats i raden.
  const next = board.map((tile, slot) => slot === to ? from : tile === from ? null : tile)
  if (spells(game, state, current, next)) return withPlayer(game, command.player, solve(game, state, now))
  const correct = to !== null && tiles[from] === flat(itemOf(game, state, current))[to]
  // Gul ram bara när man har fastnat. Ramen följer bokstaven i rutan och försvinner med den.
  const stuck = correct && now - (state.since ?? now) >= STUCK
  const hint = stuck ? to : state.hint !== undefined && next[state.hint] === board[state.hint] ? state.hint : undefined
  return withPlayer(game, command.player, { ...state, boards: { ...state.boards, [current]: next }, since: correct ? now : state.since, hint })
}

const spells = (game: Letters, state: LettersPlayer, word: number, board: Board) =>
  board.map(tile => tile === null ? ' ' : state.tiles[word][tile]).join('') === flat(itemOf(game, state, word))

/** Ett nytt ord börjar: tiden för gul ram och för hjälpen räknas om. */
function begin(state: LettersPlayer, now: number): LettersPlayer {
  return { ...state, since: now, hint: undefined, ...state.child && { nextHelp: now + HELP_FIRST } }
}

/** Det aktuella ordet är löst, och nästa kommer. */
function solve(game: Letters, state: LettersPlayer, now: number): LettersPlayer {
  const [current, ...rest] = state.queue
  return deal(game, begin({ ...state, queue: rest, solved: [...state.solved, { word: current, at: now }] }, now))
}

/** Lägger en bokstav rätt i den första rutan som är fel eller tom, och låser den (#550). */
function help(game: Letters, state: LettersPlayer, now: number): LettersPlayer {
  const [current] = state.queue
  const tiles = state.tiles[current], target = flat(itemOf(game, state, current))
  const board = boardOf(state, current)
  const locked = state.locked?.[current] ?? []
  const correct = (slot: number) => board[slot] !== null && tiles[board[slot]] === target[slot]
  const slot = board.findIndex((_, i) => !locked.includes(i) && !correct(i))
  // Alla rutor rätt utom de redan låsta: lås nästa, så att hjälpen alltid går framåt.
  const at = slot >= 0 ? slot : board.findIndex((_, i) => !locked.includes(i))
  const free = tiles.map((_, i) => i).filter(i => tiles[i] === target[at] && !locked.includes(board.indexOf(i)))
  // Hellre en lös eller felplacerad bokstav än en som redan ligger rätt någon annanstans.
  const tile = correct(at) ? board[at]! : free.find(i => !board.includes(i) || !correct(board.indexOf(i))) ?? free[0]
  const next = board.map((old, i) => i === at ? tile : old === tile ? null : old)
  if (spells(game, state, current, next)) return solve(game, state, now)
  return { ...state, boards: { ...state.boards, [current]: next }, locked: { ...state.locked, [current]: [...locked, at] },
    hint: state.hint === at ? undefined : state.hint, nextHelp: state.nextHelp! + HELP_NEXT }
}

const helpDue = (state: LettersPlayer) => state.queue.length && state.nextHelp !== undefined ? state.nextHelp : Infinity

/** Nästa gång servern har något att göra: hjälp till ett barn, eller att tiden är slut. */
export function closes(game: Letters): number {
  if (game.finished) return Infinity
  return Math.min(game.deadline, ...Object.values(game.players).map(helpDue))
}

/** Lägger hjälpen för de barn vars tid har gått ut, eller inget om ingen ska ha hjälp nu. */
export function helpStuck(game: Letters, now: number): Letters | undefined {
  const due = Object.entries(game.players).filter(([, state]) => helpDue(state) <= now)
  return due.length ? due.reduce((next, [player, state]) => withPlayer(next, player, help(next, state, now)), game) : undefined
}

// Paustiden räknas inte: spelarnas tider flyttas fram.
function shifted(players: Letters['players'], by: number): Letters['players'] {
  return Object.fromEntries(Object.entries(players).map(([player, state]) => [player, {
    ...state, ...state.since !== undefined && { since: state.since + by }, ...state.nextHelp !== undefined && { nextHelp: state.nextHelp + by },
  }]))
}

const boardOf = (state: LettersPlayer, word: number): Board => state.boards?.[word] ?? state.tiles[word].map(() => null)

// Ger bokstäver till det aktuella ordet, om spelaren inte redan har dem.
function deal(game: Letters, state: LettersPlayer, draw: Draw = randomInt): LettersPlayer {
  const [current] = state.queue
  if (current === undefined || state.tiles[current]) return state
  return { ...state, tiles: { ...state.tiles, [current]: scrambleItem(itemOf(game, state, current), draw) } }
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
    groups: current === undefined ? [] : groupLengths(itemOf(game, state, current)),
    placed: current === undefined ? [] : boardOf(state, current),
    ...state.hint !== undefined && { hint: state.hint },
    ...state.locked?.[current]?.length && { locked: state.locked[current] },
    solved: state.solved.map(solved => itemOf(game, state, solved.word)),
  }
}

export const lettersActive = (game: Game) => !!game.letters && !game.letters.finished

export function startLettersGame(game: Game, context: RoundContext): Game | undefined {
  const participants = game.players.filter(p => !game.left.includes(p) && context.online.includes(p))
  if (!game.phase.startsWith('round-') || participants.length < 2) return
  const sentences = drawSentences(Math.floor(ADULT_WORDS.length / 5), randomInt)
  return { ...game, ready: undefined, overrides: undefined, wait: undefined, minigame: undefined, letters: startLetters(participants, context.now, randomInt, ADULT_WORDS, context.child ?? [], sentences) }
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
  if (letters.frozen !== undefined) {
    // Paustiden räknas inte, varken mot klockan eller mot minuten utan rätt bokstav.
    const paused = context.now + letters.frozen - letters.deadline
    letters = { ...letters, players: shifted(letters.players, paused), deadline: context.now + letters.frozen, frozen: undefined }
  }
  const waiting = Object.keys(letters.players).filter(p => context.online.includes(p))
  const nobodyLeft = !Object.keys(letters.players).length
  return nobodyLeft || (waiting.length && over(letters, context.now, waiting)) ? finish(game, letters) : { ...game, letters }
}

/** Ett barn ska ha hjälp, eller tiden är ute. */
export function timeoutLetters(game: Game, context: RoundContext): Game | undefined {
  const letters = game.letters!
  if (game.paused) return
  if (letters.deadline <= context.now) return finish(game, letters)
  const helped = helpStuck(letters, context.now)
  return helped && { ...game, letters: helped }
}

/** TV:ns Hoppa över: spelet avslutas med det som är löst. */
export const skipLetters = (game: Game): Game => finish(game, game.letters!)

/** Vyn i spelet. Spelare anges med platsnummer, och orden lämnar bara servern till den som har löst dem. */
export function lettersView(game: Game, letters: Letters, player: string | undefined, now: number): NonNullable<GameView['letters']> {
  const seat = (p: string) => game.players.indexOf(p) + 1
  const own = player !== undefined && letters.players[player] ? view(letters, player, now) as { tiles: string[], groups: number[], placed: (number | null)[], hint?: number, locked?: number[], solved: string[] } : undefined
  return {
    remaining: letters.finished ? 0 : letters.frozen ?? Math.max(0, letters.deadline - now),
    finished: !!letters.finished,
    scores: letters.results
      ? letters.results.filter(r => !game.left.includes(r.player)).map(({ player, solved, place, amount }) => ({ seat: seat(player), solved, place, amount }))
      : Object.entries(letters.players).map(([p, state]) => ({ seat: seat(p), solved: state.solved.length })).sort((a, b) => a.seat - b.seat),
    ...own && { me: { tiles: own.tiles, groups: own.groups, placed: own.placed, ...own.hint !== undefined && { hint: own.hint }, ...own.locked && { locked: own.locked }, solved: own.solved } }
  }
}
