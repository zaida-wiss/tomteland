// Varje nisse är en färdig bild med ett hål för ansiktet (beslutet 2026-12-19).
// Hålets form och läge är data per nisse, så fler bilder kan läggas till utan kodändring.
// Alla mått är pixlar i helkroppsbilden (600 px bred) i web/public/nissar/<id>.webp.
export type Hole = { shape: 'ellipse', cx: number, cy: number, rx: number, ry: number }
export type View = 'full' | 'face' | 'head' | 'stand'

export const imageWidth = 600

const nissar: Record<string, { height: number, hole: Hole }> = {
  N01: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N02: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N03: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N04: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N05: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N06: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N07: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N08: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N09: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N10: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N11: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N12: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N13: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N14: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N15: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N16: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N17: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N18: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N19: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N20: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N21: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N22: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N23: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N24: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N25: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N26: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N27: { height: 1240, hole: { shape: 'ellipse', cx: 292.0, cy: 380.0, rx: 76.0, ry: 83.0 } },
  N28: { height: 1411, hole: { shape: 'ellipse', cx: 287.5, cy: 495.0, rx: 128.0, ry: 125.5 } },
  N29: { height: 1563, hole: { shape: 'ellipse', cx: 296.5, cy: 627.5, rx: 111.0, ry: 114.0 } },
  N30: { height: 1555, hole: { shape: 'ellipse', cx: 280.5, cy: 590.0, rx: 121.0, ry: 110.5 } },
}

// Var figuren börjar och var fötterna slutar i varje bild N01–N30, så att alla kan stå på samma linje.
const figures: [number, number][] = [[99, 1394], [98, 1351], [96, 1395], [126, 1436], [63, 1339], [121, 1126], [111, 1253], [95, 1495], [80, 1314], [76, 1190], [45, 1203], [46, 1177], [88, 1172], [69, 1217], [27, 1304], [89, 1286], [103, 1259], [52, 1207], [4, 1428], [5, 1546], [4, 1440], [5, 1538], [5, 1474], [5, 1542], [4, 1465], [5, 1564], [5, 1469], [4, 1407], [5, 1558], [6, 1550]]

export const nisseIds = Object.keys(nissar)

// Okänt id (till exempel från en äldre session) ger första nissen. Varje id N01–N30 har en egen bild.
function known(id: string) {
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
  if (view === 'stand') {
    const [top, feet] = figures[Number(known(id).slice(1)) - 1]
    return { x: 0, y: top, width: imageWidth, height: feet - top }
  }
  const hole = holeFor(id)
  if (view === 'head') {
    const side = Math.round(Math.max(hole.rx, hole.ry) * 3.8)
    return { x: hole.cx - side / 2, y: hole.cy - side * .62, width: side, height: side }
  }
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
