import type { GameView } from '@tomteland/shared'
import type { Game } from './engine.js'

// Only these public lines cross the server boundary. Never send a story pack or a player key.
export function presentation(game: Game, names: string[] = []): GameView['story'] {
  const { mystery, phase } = game
  if (!mystery) return
  if (phase === 'intro') {
    return {
      relations: mystery.relations.map(({ player, role, villager }) =>
        `${names[game.players.indexOf(player)] ?? `Nisse ${game.players.indexOf(player) + 1}`} ${role} ${villager}.`)
    }
  }
  if (phase === 'round-2' && !game.auction?.opening) {
    const name = mystery.reporter[0].toUpperCase() + mystery.reporter.slice(1)
    return { alarm: name + ' slår larm! ' + mystery.plan[2].block }
  }
}

// Rollbesättningen i introt: varje nisse med sin bybo och alla byns bybor. Inget om lösningen eller vem som larmar.
export function cast(game: Game): GameView['cast'] {
  const { mystery, phase } = game
  if (!mystery || phase !== 'intro') return
  return {
    nissar: mystery.relations.map(({ player, role, villager }) => ({ seat: game.players.indexOf(player) + 1, relation: `${role} ${villager}` })),
    byborna: [...mystery.villagers]
  }
}

// Det som framkommit om varje nisse, sett av en spelare (#685). Släktskapet har alla hört i introt.
export function framkommet(game: Game, player: string): NonNullable<GameView['framkommet']> {
  return Object.fromEntries(game.players.map((about, index) => [index + 1, [
    ...game.mystery!.relations.filter(r => r.player === about)
      .map(({ role, villager }) => ({ text: `${role[0].toUpperCase()}${role.slice(1)} ${villager}.` })),
    ...(game.found ?? []).filter(f => f.about === about && (!f.player || f.player === player))
      .map(f => ({ text: f.text, ...f.player && { private: true as const } }))
  ]]))
}
