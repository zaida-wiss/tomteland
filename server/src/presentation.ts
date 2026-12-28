import type { GameView } from '@tomteland/shared'
import type { Game } from './engine.js'

export const alarmText = (reporter: string, block: string) => `${reporter[0].toUpperCase()}${reporter.slice(1)} slår larm! ${block}`

// Only these public lines cross the server boundary. Never send a story pack or a player key.
export function presentation(game: Game): GameView['story'] {
  const { mystery, phase } = game
  // Introt presenterar ingen (#1135). Vad som har hänt visas bara på sin egen skärm (#946).
  if (mystery && phase !== 'intro' && game.news) return { alarm: alarmText(mystery.reporter, mystery.plan[2].block) }
}

// Det som framkommit om varje nisse, sett av en spelare (#685). Släktskapet läses bara i spelboken (#1135).
export function framkommet(game: Game, player: string): NonNullable<GameView['framkommet']> {
  return Object.fromEntries(game.players.map((about, index) => [index + 1, [
    ...game.mystery!.relations.filter(r => r.player === about)
      .map(({ role, villager }) => ({ text: `${role[0].toUpperCase()}${role.slice(1)} ${villager}.` })),
    ...(game.found ?? []).filter(f => f.about === about && (!f.player || f.player === player))
      .map(f => ({ text: f.text, ...f.player && { private: true as const } }))
  ]]))
}
