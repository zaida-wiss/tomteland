import { randomInt } from 'node:crypto'

// Lagindelning för lagspel (#554, återanvänds av Rita-gissa #505). Regler: julcharader.md, "Lag och omgångar".

/** Antal lag: inga under fyra spelare, två lag från 4 till 8, tre lag från 9. Aldrig fler (beslut 2026-12-24, #771). */
export function teamCount(players: number): number {
  if (players < 4) return 0
  return players < 9 ? 2 : 3
}

/** Slumpar in spelarna i lag så lika stora som möjligt. `draw(limit)` ger ett heltal från 0 till limit - 1. */
export function splitTeams(players: string[], draw: (limit: number) => number = randomInt): string[][] {
  const shuffled = [...players]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = draw(i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  const teams: string[][] = Array.from({ length: teamCount(players.length) }, () => [])
  shuffled.forEach((player, index) => teams[index % teams.length].push(player))
  return teams
}
