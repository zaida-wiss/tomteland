// En ny nisse mitt i spelet (#1317, ägaren 2026-12-30). Den nya är med från nästa steg: aldrig mitt i ett minispel,
// en fråga eller en auktion, så att inget som pågår störs.
import type { Game } from './engine.js'
import { betActive } from './bet.js'
import { lettersActive } from './letters.js'
import { parcelActive } from './parcel.js'
import { raceActive } from './race.js'
import { reactionActive } from './reaction.js'
import { skatingActive } from './skating.js'
import { sortingActive } from './sorting.js'
import { timingActive } from './timing.js'
import { START_COINS } from './mini.js'

/** Spelet går att komma in i så länge ingen har löst mysteriet. */
export const open = (game: Game) => game.phase !== 'lobby' && !game.winner && !game.solved?.length

const busy = (game: Game) => !!game.wyr || !!game.between || (!!game.auction && !game.auction.resolved)
  || (!!game.minigame && !game.minigame.finished) || (!!game.series && !game.series.done)
  || betActive(game) || lettersActive(game) || parcelActive(game) || raceActive(game) || reactionActive(game)
  || skatingActive(game) || sortingActive(game) || timingActive(game)
  || (game.drawingMatch ? !game.drawingMatch.result : !!game.drawing?.some(turn => turn.stage !== 'finished'))

/** Antalet stugor som har delat ut samtal. Den nya börjar på samma plats i följden som de andra. */
const heardRounds = (game: Game) => Math.max(0, ...game.players.map(player =>
  (game.missed?.[player] ?? 0) + (game.tips?.filter(tip => tip.player === player).length ?? 0)))

// Sanningen och ledtrådarna är låsta sedan start. Den nya får en av de första spelarnas samtalsordning, så att
// samtalen hen får från och med nu leder till samma lösning. De som redan har delats ut får hen inte.
function seat(game: Game, player: string): Game {
  const missed = heardRounds(game)
  const source = game.players[game.players.length % Math.max(1, game.players.length - (game.joined ?? 0))]!
  const mystery = game.mystery && {
    ...game.mystery,
    ...game.mystery.order?.[source] && { order: { ...game.mystery.order, [player]: game.mystery.order[source] } },
    relations: [...game.mystery.relations, ...game.mystery.relations.filter(r => r.player === source).map(r => ({ ...r, player }))]
  }
  return {
    ...game, players: [...game.players, player], joined: (game.joined ?? 0) + 1,
    ...mystery && { mystery },
    ...missed && { missed: { ...game.missed, [player]: missed } },
    // Bara minispel: samma saldo som alla får när ett minispel väljs.
    ...game.mode === 'mini' && { coins: { ...game.coins, [player]: START_COINS } }
  }
}

/** Släpper in dem som väntar, när inget pågår. */
export function admit(game: Game): Game {
  if (!game.queued?.length || !open(game) || busy(game)) return game
  const { queued, ...rest } = game
  return queued.reduce(seat, rest as Game)
}
