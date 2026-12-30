import { describe, expect, it } from 'vitest'
import { AUCTION_ITEMS } from './auction.js'
import { newGame, play, type Command, type Game } from './engine.js'
import type { MiniId } from './mini.js'
import type { Minigame } from './playOrder.js'

// Ägaren 2026-12-30 (#1288): alla får vara med och göra momentet i varje minispel, även när man är många.
// I Bara minispel minst två gånger var. Bokstavsgröten och Paketet är undantagna från två gånger.
// Testgräns: play() och view(). Spelen drivs till slut med klockan och spelarnas egna tryck.
const crowd = (count: number) => Array.from({ length: count }, (_, i) => 's' + i)
type Seen = Map<string, number>

function drive(start: Game, players: string[], done: (game: Game) => boolean) {
  let game = start
  let now = 1000
  const times: Seen = new Map()
  const plays = new Set<string>()
  const count = (key: string, who: string[]) => {
    if (plays.has(key)) return
    plays.add(key)
    for (const player of who) times.set(player, (times.get(player) ?? 0) + 1)
  }
  // Vem som gör momentet just nu: visar, ritar, håller, åker, sorterar eller stoppar sin tid.
  const look = (g: Game) => {
    const at = g.phase
    if (g.series && g.minigame) count(`c${at}${g.series.index}`, g.minigame.acts?.map(a => a.actor) ?? [g.minigame.actor])
    for (const turn of g.drawing ?? []) if (!g.drawingMatch?.result) count(`d${at}${g.drawingMatch?.round}${turn.drawer}`, [turn.drawer])
    if (g.bet && !g.bet.finished) {
      const actor = g.bet.queue[0]!
      count(`b${at}${g.bet.shown?.length ?? 0}`, g.bet.groups?.find(group => group.includes(actor)) ?? [actor])
    }
    if (g.race && !g.race.finished) count(`r${at}${g.race.round}`, g.race.heats[g.race.round - 1]!)
    if (g.skating && !g.skating.finished) count(`k${at}${g.skating.round}`, g.skating.heats[g.skating.round - 1]!)
    if (g.timing && !g.timing.redo) count(`t${at}`, g.timing.participants)
    if (g.sorting && !g.sorting.finished) count(`o${at}${g.sorting.round}`, g.sorting.participants)
    if (g.parcel && g.parcel.stage === 'playing') count(`p${at}${g.parcel.round}${g.parcel.holder}`, [g.parcel.holder])
    if (g.reaction) count(`x${at}`, players)
  }
  const context = () => ({ now, online: players, wired: true, auction: AUCTION_ITEMS })
  const tried = (command: Command) => {
    const next = play(game, command, context())
    if (next) { game = next; look(game) }
    return !!next
  }
  look(game)
  for (let i = 0; i < 6000 && !done(game); i++) {
    if (game.ready) { for (const player of players) tried({ type: 'ready', phase: game.phase, player }); continue }
    if (game.summary || game.news) { tried({ type: 'host', action: 'skip' }); continue }
    // Paketet skickas runt, så att var och en som har det kan skicka vidare.
    if (game.parcel?.stage === 'playing' && tried({ type: 'parcelpass', player: game.parcel.holder })) { now += 500; if (i % 3) continue }
    let acted = false
    for (const player of players) {
      for (const command of [{ type: 'drawready', player }, { type: 'wager', player, pick: 'abstain', amount: 0 }, { type: 'begin', player }, { type: 'vote', phase: game.phase, player, cleared: true }] as Command[]) {
        acted = tried(command) || acted
      }
    }
    if (game.timing?.running || game.sorting?.running) for (const [index, player] of players.entries()) { now += 7 + index; tried({ type: 'stop', player }) }
    if (acted) continue
    now += game.parcel ? 1000 : game.race || game.skating ? 5000 : 30000
    if (!tried({ type: 'timeout' })) now += 200000
  }
  expect(done(game), 'spelet tog slut').toBe(true)
  return { game, times }
}

function mini(id: MiniId, players: string[], before: (game: Game) => Game = g => g) {
  const at = { now: 1000, online: players, wired: true }
  let game = play(newGame(), { type: 'start', players, mode: 'mini' }, at)!
  game = play(game, { type: 'host', action: 'pick', minigame: id }, at)!
  return drive(before(game), players, g => !!g.menu)
}

function full(id: Minigame, players: string[]) {
  const at = { now: 1000, online: players, wired: true }
  const started = play(newGame(), { type: 'start', players }, at)!
  const game: Game = { ...started, phase: 'round-2', order: [id, ...started.order!.slice(1)], wired: true, ready: [] }
  return drive(game, players, g => g.summary === 'outcome')
}

const least = (times: Seen, players: string[]) => Math.min(...players.map(p => times.get(p) ?? 0))

const TURNS = ['julcharader', 'gissa-tiden', 'sorteringskampen', 'ballongtavling', 'saker-pa-det-muntligt', 'skridskolopp', 'reaktionsfoto'] as const

describe.each([2, 4, 30])('med %i spelare', count => {
  const players = crowd(count)

  it.each([...TURNS, 'rita-gissa', 'skridskor'] as const)('Bara minispel %s: alla gör momentet minst två gånger', id => {
    // Reaktionsfoto har sex egna omgångar där alla fotar.
    expect(least(mini(id, players).times, players)).toBeGreaterThanOrEqual(id === 'reaktionsfoto' ? 1 : 2)
  }, 60000)

  it.each([...TURNS, 'paketet'] as const)('Hela spelet %s: alla gör momentet', id => {
    expect(least(full(id, players).times, players)).toBeGreaterThanOrEqual(1)
  }, 60000)

  it('Bara minispel paketet: alla får hålla paketet', () => {
    expect(least(mini('paketet', players).times, players)).toBeGreaterThanOrEqual(1)
  }, 60000)
})
