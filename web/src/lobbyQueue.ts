// Kön till portalen i TV-lobbyn. current är den som står i portalen just nu.

// Plats i kön, 0 längst fram. Den i portalen räknas sist, så den går sist när den kliver ut.
export const queuePosition = (index: number, current: number, count: number) => (index - current - 1 + count) % count

// De främsta är lite större.
export const frontScale = (position: number, count: number) => 1 - .3 * position / Math.max(1, count - 1)

// Fler än åtta räknas som många: då visar spelarpanelen vilka som är med, och ingen kö ritas (#591).
export const isMany = (count: number) => count > 8

export const queueSize = (count: number) => isMany(count) ? 'none' : count <= 6 ? 'big' : 'medium'
