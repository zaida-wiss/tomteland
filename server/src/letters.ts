import { randomInt } from 'node:crypto'

// Bokstavsgröten: serverns regler. Varje spelare får samma fem ord i egen ordning och med egna blandade bokstäver.
// Rätt ordning avgörs här, och tiden kommer från `now`. Ordet lämnar aldrig servern medan spelet pågår.
export const LETTERS_TIME = 180000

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
/** `queue` är ord som återstår, i ordning, där första är det aktuella. `tiles` är blandningen per ord. */
export type LettersPlayer = { queue: number[], tiles: Record<number, string[]>, solved: Solved[] }
export type Letters = { deadline: number, words: string[], players: Record<string, LettersPlayer> }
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
  const state = Object.fromEntries(players.map(player => [player, {
    queue: ordered.map((_, i) => i),
    tiles: Object.fromEntries(ordered.map((word, i) => [i, scramble(word, draw)])),
    solved: [],
  }]))
  return { deadline: now + LETTERS_TIME, words: ordered, players: state }
}

const isIndex = (n: number, length: number) => Number.isInteger(n) && n >= 0 && n < length

export function play(game: Letters, command: Command, now: number): Letters | undefined {
  if (now >= game.deadline) return
  const state = game.players[command.player]
  if (!state || state.queue.length === 0) return
  const [current, ...rest] = state.queue
  if (command.type === 'skip') {
    if (rest.length === 0) return
    return withPlayer(game, command.player, { ...state, queue: [...rest, current] })
  }
  const tiles = state.tiles[current]
  const { from, to } = command
  if (!isIndex(from, tiles.length) || !isIndex(to, tiles.length) || from === to) return
  const moved = [...tiles]
  const [tile] = moved.splice(from, 1)
  moved.splice(to, 0, tile)
  if (moved.join('') === game.words[current]) {
    return withPlayer(game, command.player, { queue: rest, tiles: state.tiles, solved: [...state.solved, { word: current, at: now }] })
  }
  return withPlayer(game, command.player, { ...state, tiles: { ...state.tiles, [current]: moved } })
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
