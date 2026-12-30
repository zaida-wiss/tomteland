// Den slingrande banans form (#1052): hur långt åt sidan isens mitt ligger efter `s` tag, i halva isbredder.
// Bara utseendet på TV:n. Spår, hinder och regler är desamma (server/src/skating.ts).
const UTSLAG = .28
/** Brytpunkterna: tag och sidoläge. Rak vid start och mål. */
const PUNKTER = [[0, 0], [3, 0], [8, UTSLAG], [14, -UTSLAG], [20, UTSLAG], [26, -UTSLAG], [30, 0]] as const

export function kurva(s: number) {
  const i = PUNKTER.findIndex(([tag]) => tag > s)
  if (i < 1) return 0
  const [a, x] = PUNKTER[i - 1]!, [b, y] = PUNKTER[i]!
  return x + (y - x) * (1 - Math.cos(Math.PI * (s - a) / (b - a))) / 2
}

export const SVANGAR = PUNKTER.slice(1).flatMap(([to, y], i) => {
  const [from, x] = PUNKTER[i]!
  return x === y ? [] : [{ from, to, hall: y > x ? 'right' as const : 'left' as const }]
})
