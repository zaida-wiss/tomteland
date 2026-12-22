// Varje nisse är en färdig bild med ett hål för ansiktet (beslutet 2026-12-19).
// Hålets form och läge är data per nisse, så fler bilder kan läggas till utan kodändring.
// Alla mått är pixlar i helkroppsbilden (600 px bred) i web/public/nissar/<id>.webp.
export type Hole = { shape: 'ellipse', cx: number, cy: number, rx: number, ry: number }
export type View = 'full' | 'face'

export const imageWidth = 600

const nissar: Record<string, { height: number, hole: Hole }> = {
  N01: { height: 1441, hole: { shape: 'ellipse', cx: 283.0, cy: 526.5, rx: 115.5, ry: 134.0 } },
  N02: { height: 1473, hole: { shape: 'ellipse', cx: 292.5, cy: 581.0, rx: 132.0, ry: 127.5 } },
  N03: { height: 1421, hole: { shape: 'ellipse', cx: 304.0, cy: 524.0, rx: 115.5, ry: 116.5 } },
  N04: { height: 1473, hole: { shape: 'ellipse', cx: 286.5, cy: 596.5, rx: 127.0, ry: 96.0 } },
  N05: { height: 1415, hole: { shape: 'ellipse', cx: 288.0, cy: 498.5, rx: 127.5, ry: 126.0 } },
  N06: { height: 1424, hole: { shape: 'ellipse', cx: 305.0, cy: 526.0, rx: 110.5, ry: 116.5 } },
  N07: { height: 1511, hole: { shape: 'ellipse', cx: 274.0, cy: 577.5, rx: 123.5, ry: 101.0 } },
  N08: { height: 1602, hole: { shape: 'ellipse', cx: 303.0, cy: 656.0, rx: 129.5, ry: 128.5 } },
  N09: { height: 1432, hole: { shape: 'ellipse', cx: 280.5, cy: 560.0, rx: 116.0, ry: 104.5 } },
  N10: { height: 1551, hole: { shape: 'ellipse', cx: 298.0, cy: 653.5, rx: 108.5, ry: 141.0 } },
  N11: { height: 1444, hole: { shape: 'ellipse', cx: 289.5, cy: 526.5, rx: 110.0, ry: 135.0 } },
  N12: { height: 1543, hole: { shape: 'ellipse', cx: 297.5, cy: 648.5, rx: 116.0, ry: 142.0 } },
  N13: { height: 1479, hole: { shape: 'ellipse', cx: 284.5, cy: 561.5, rx: 117.0, ry: 112.0 } },
  N14: { height: 1547, hole: { shape: 'ellipse', cx: 296.0, cy: 652.0, rx: 110.5, ry: 134.5 } },
  N15: { height: 1469, hole: { shape: 'ellipse', cx: 294.5, cy: 575.5, rx: 120.0, ry: 123.0 } },
  N16: { height: 1569, hole: { shape: 'ellipse', cx: 297.0, cy: 614.5, rx: 108.5, ry: 118.0 } },
  N17: { height: 1474, hole: { shape: 'ellipse', cx: 292.5, cy: 579.0, rx: 118.0, ry: 119.5 } },
  N18: { height: 1411, hole: { shape: 'ellipse', cx: 287.5, cy: 495.0, rx: 128.0, ry: 125.5 } },
  N19: { height: 1563, hole: { shape: 'ellipse', cx: 296.5, cy: 627.5, rx: 111.0, ry: 114.0 } },
  N20: { height: 1555, hole: { shape: 'ellipse', cx: 280.5, cy: 590.0, rx: 121.0, ry: 110.5 } },
}

export const nisseIds = Object.keys(nissar)

// Okänt id (till exempel från en äldre session) ger första nissen.
function known(id: string) {
  // N21–N30 har egna ansikten och delar dräkt med N01–N10.
  if (/^N(2[1-9]|30)$/.test(id)) return nisseIds[Number(id.slice(1)) - 21]
  return nissar[id] ? id : nisseIds[0]
}

export function holeFor(id: string): Hole {
  return nissar[known(id)].hole
}

export function imageHeight(id: string) {
  return nissar[known(id)].height
}

export function imageUrl(id: string) {
  return `/nissar/${known(id)}.webp`
}

// 'full' = hela nissen. 'face' = från axlarna upp till luvspetsen (TV-marginalen, listor).
export function viewBoxFor(id: string, view: View) {
  const hole = holeFor(id)
  const height = view === 'full' ? imageHeight(id) : Math.round(hole.cy + hole.ry * 1.7)
  return { x: 0, y: 0, width: imageWidth, height }
}

// Fotot fyller hålets omslutande ruta och klipps sedan till hålets form.
export function photoFrame(hole: Hole) {
  return { x: hole.cx - hole.rx, y: hole.cy - hole.ry, width: 2 * hole.rx, height: 2 * hole.ry }
}

export function holeContains(hole: Hole, x: number, y: number) {
  return ((x - hole.cx) / hole.rx) ** 2 + ((y - hole.cy) / hole.ry) ** 2 <= 1
}
