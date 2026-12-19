import type { GameView } from '@tomteland/shared'
import type { Game } from './engine.js'

// Only these public lines cross the server boundary. Never send a story pack or a player key.
export function presentation(game: Game): GameView['story'] {
  const { mystery, phase } = game
  if (!mystery) return
  if (phase === 'intro' || phase === 'round-1') {
    return {
      relations: mystery.relations.map(({ player, role, villager }) =>
        `Nisse ${game.players.indexOf(player) + 1} ${role} ${villager}.`)
    }
  }
  if (phase === 'round-2') {
    const name = mystery.reporter[0].toUpperCase() + mystery.reporter.slice(1)
    return { alarm: name + ' slår larm! ' + mystery.plan[2].block }
  }
}
