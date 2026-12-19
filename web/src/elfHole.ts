// Varje nisse är en färdig bild med ett hål för ansiktet (beslutet 2026-12-19).
// Hålets form och läge är data per nisse, så målade bilder kan bytas in utan kodändring.
export type Hole = { shape: 'ellipse', cx: number, cy: number, rx: number, ry: number }

export const portraitBox = { width: 120, height: 132 }

// Platshållarnissens hål. Riktiga bilder lägger till egna poster här (id -> hål).
const standardHole: Hole = { shape: 'ellipse', cx: 60, cy: 80, rx: 20, ry: 23 }
const holes: Record<string, Hole> = {}

export function holeFor(id: string): Hole {
  return holes[id] ?? standardHole
}

// Fotot fyller hålets omslutande ruta och klipps sedan till hålets form.
export function photoFrame(hole: Hole) {
  return { x: hole.cx - hole.rx, y: hole.cy - hole.ry, width: 2 * hole.rx, height: 2 * hole.ry }
}

export function holeContains(hole: Hole, x: number, y: number) {
  return ((x - hole.cx) / hole.rx) ** 2 + ((y - hole.cy) / hole.ry) ** 2 <= 1
}
