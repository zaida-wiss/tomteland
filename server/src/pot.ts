// Vinstsumman i ett minispel (beslut 2026-12-19, docs/DECISIONS_2026_04.md): 50 tomtepengar per deltagare, delade efter placering.
export const POT_PER_PLAYER = 50

// Andelar av potten för dem som har klarat uppdraget. Fem eller fler: plats 1 får hälften, resten linjärt (2026-12-20).
function shares(count: number): number[] {
  if (count <= 1) return count === 1 ? [1] : []
  if (count === 2) return [0.6, 0.4]
  if (count === 3) return [0.5, 0.3, 0.2]
  if (count === 4) return [0.4, 0.3, 0.2, 0.1]
  const parts = (count * (count - 1)) / 2
  return [0.5, ...Array.from({ length: count - 1 }, (_, i) => 0.5 * (count - 1 - i) / parts)]
}

/** Heltal per placering, i ordning. Avrundningen hamnar hos vinnaren, så att hela potten delas ut. */
export function prizes(pot: number, count: number): number[] {
  const values = shares(count).map(share => Math.floor(pot * share + 1e-9))
  if (values.length) values[0] += pot - values.reduce((sum, value) => sum + value, 0)
  return values
}
