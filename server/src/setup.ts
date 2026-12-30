// Valen före ett spel (#1288): den som styr TV:n kan välja ett kortare spel, och vilka som ritar eller visar.
// Förvalt får alla köra, hur lång tid det än tar. Inget av valen krävs.
import type { GameView } from '@tomteland/shared'
import type { Game, RoundContext } from './engine.js'
import { skatesOnce, type MiniId } from './mini.js'
import { playsCharades } from './playOrder.js'

const TURNS = 6
const present = (game: Game, online: string[]) => game.players.filter(p => !game.left.includes(p) && online.includes(p))
// Spelet som väntar på Redo. I Hela spelet är det bara julcharaderna som kan bli långa.
const waiting = (game: Game, count: number): MiniId | undefined => !game.ready || game.between || game.second ? undefined
  : game.pick ?? (game.mode !== 'mini' && game.phase !== 'intro' && playsCharades(game, count) ? 'julcharader' : undefined)

// Så många är det i det största laget, när julcharaderna eller Rita-gissa delar upp.
const largest = (count: number) => Math.ceil(count / (count > 20 ? 3 : count > 10 ? 2 : 1))

function longer(game: Game, id: MiniId, count: number) {
  const times = game.mode === 'mini' ? 2 : 1
  if (id === 'julcharader' || id === 'rita-gissa') return times * largest(game.actors?.length ?? count) > TURNS
  if (game.mode !== 'mini') return false
  if (id === 'saker-pa-det-muntligt') return times * (count >= 7 ? TURNS : count) > TURNS
  if (id === 'skridskor') return skatesOnce(count)
  return ['gissa-tiden', 'sorteringskampen', 'ballongtavling', 'skridskolopp'].includes(id)
}

const roles = (id: MiniId) => id === 'julcharader' || id === 'rita-gissa'

export function setupView(game: Game, online: string[]): Pick<NonNullable<GameView['preparation']>, 'short' | 'actors'> {
  const players = present(game, online)
  const id = waiting(game, players.length)
  if (!id) return {}
  return {
    ...longer(game, id, players.length) && { short: !!game.short },
    ...roles(id) && { actors: players.map(p => ({ seat: game.players.indexOf(p) + 1, on: !game.actors || game.actors.includes(p) })) }
  }
}

export function toggleShort(game: Game, context: RoundContext): Game | undefined {
  if (game.paused || setupView(game, context.online).short === undefined) return
  return { ...game, short: game.short ? undefined : true }
}

/** Alla ritar tills någon väljs bort. Minst en måste vara kvar, och alla valda är detsamma som inget val. */
export function toggleActor(game: Game, seat: number, context: RoundContext): Game | undefined {
  const players = present(game, context.online)
  const player = game.players[seat - 1]
  if (game.paused || !player || !players.includes(player) || !setupView(game, context.online).actors) return
  const chosen = game.actors ?? players
  const next = chosen.includes(player) ? chosen.filter(p => p !== player) : [...chosen, player]
  if (!next.length) return
  return { ...game, actors: players.every(p => next.includes(p)) ? undefined : next }
}
