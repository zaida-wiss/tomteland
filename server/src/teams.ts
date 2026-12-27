import { randomInt } from 'node:crypto'

// Lagindelning för lagspel (#554, återanvänds av Rita-gissa #505). Regler: julcharader.md, "Lag och omgångar".

/** Antal lag: inga under fyra spelare, två lag från 4 till 8, tre lag från 9. Aldrig fler (beslut 2026-12-24, #771). */
export function teamCount(players: number): number {
  if (players < 4) return 0
  return players < 9 ? 2 : 3
}

/**
 * Slumpar in spelarna i lag så lika stora som möjligt. `draw(limit)` ger ett heltal från 0 till limit - 1.
 * `shy` markerar dem som inte gärna står i centrum (#555): de sprids så jämnt som möjligt, och först
 * får varje lag en som är okej med att visa, om det räcker.
 */
export function splitTeams(
  players: string[], draw: (limit: number) => number = randomInt, shy: (player: string) => boolean = () => false
): string[][] {
  const shuffled = [...players]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = draw(i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  const count = teamCount(players.length)
  const teams: string[][] = Array.from({ length: count }, () => [])
  // Okej-med-att-visa delas ut först och runt, så varje lag får en om det finns tillräckligt många.
  // De stillsamma fortsätter runt från där det slutade, så att både lagstorlek och antal stillsamma jämnar ut sig.
  const bold = shuffled.filter(p => !shy(p))
  const quiet = shuffled.filter(p => shy(p))
  const dealt = [...bold, ...quiet]
  dealt.forEach((player, index) => teams[index % count].push(player))
  return teams
}
