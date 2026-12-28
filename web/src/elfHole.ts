// Varje nisse är en färdig bild med ett hål för ansiktet (beslutet 2026-12-19).
// Hålets form och läge är data per nisse, så fler bilder kan läggas till utan kodändring.
// Alla mått är pixlar i helkroppsbilden (600 px bred) i web/public/nissar/<id>.webp.
export type Hole = { shape: 'ellipse', cx: number, cy: number, rx: number, ry: number }
export type View = 'full' | 'face' | 'head' | 'stand' | 'portratt'

export const imageWidth = 600

// Ramen i fotosteget och hålet på nissen har samma avlånga form (ägaren 2026-12-24, #687).
export const faceOval = { width: 3, height: 4 }
const oval = (cx: number, cy: number, ry: number): Hole => ({ shape: 'ellipse', cx, cy, rx: ry * faceOval.width / faceOval.height, ry })

const nissar: Record<string, { height: number, hole: Hole }> = {
  N01: { height: 1240, hole: oval(292, 380, 104) },
  N02: { height: 1240, hole: oval(292, 380, 104) },
  N03: { height: 1240, hole: oval(293, 397, 112) },
  N04: { height: 1240, hole: oval(291, 387, 108) },
  N05: { height: 1240, hole: oval(292, 390, 108) },
  N06: { height: 1240, hole: oval(293, 385, 104) },
  N07: { height: 1240, hole: oval(292, 380, 104) },
  N08: { height: 1240, hole: oval(292, 386, 112) },
  N09: { height: 1240, hole: oval(292, 384, 104) },
  N10: { height: 1240, hole: oval(292, 382, 104) },
  N11: { height: 1240, hole: oval(292, 375, 108) },
  N12: { height: 1240, hole: oval(293, 373, 108) },
  N13: { height: 1240, hole: oval(293, 367, 104) },
  N14: { height: 1240, hole: oval(293, 376, 104) },
  N15: { height: 1240, hole: oval(291, 386, 108) },
  N16: { height: 1240, hole: oval(292, 388, 108) },
  N17: { height: 1240, hole: oval(292, 385, 104) },
  N18: { height: 1240, hole: oval(291, 389, 108) },
  N19: { height: 1240, hole: oval(292, 380, 104) },
  N20: { height: 1240, hole: oval(293, 378, 104) },
  N21: { height: 1240, hole: oval(290, 383, 104) },
  N22: { height: 1240, hole: oval(292, 380, 104) },
  N23: { height: 1240, hole: oval(292, 380, 104) },
  N24: { height: 1240, hole: oval(292, 380, 104) },
  N25: { height: 1240, hole: oval(292, 380, 104) },
  N26: { height: 1240, hole: oval(292, 380, 104) },
  N27: { height: 1240, hole: oval(294, 381, 104) },
  N28: { height: 1411, hole: { shape: 'ellipse', cx: 287.5, cy: 495.0, rx: 128.0, ry: 125.5 } },
  N29: { height: 1563, hole: { shape: 'ellipse', cx: 296.5, cy: 627.5, rx: 111.0, ry: 114.0 } },
  N30: { height: 1555, hole: { shape: 'ellipse', cx: 280.5, cy: 590.0, rx: 121.0, ry: 110.5 } },
}

// Var figuren börjar och var fötterna slutar i varje bild N01–N30, så att alla kan stå på samma linje.
const figures: [number, number][] = [[83, 1118], [82, 1084], [81, 1120], [105, 1152], [54, 1075], [101, 905], [93, 1007], [80, 1198], [68, 1055], [66, 957], [40, 966], [40, 945], [75, 941], [59, 977], [26, 1048], [76, 1033], [87, 1011], [46, 970], [194, 888], [191, 856], [198, 802], [214, 809], [176, 811], [177, 881], [169, 917], [189, 949], [176, 935], [4, 1407], [4, 1559], [5, 1551]]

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
  // Resultattabellens stående porträtt: ansiktet lika stort och på samma plats för alla, luvan ovanför.
  if (view === 'portratt') {
    const r = Math.min(hole.rx, hole.ry)
    const height = r * (portraitUp + portraitDown)
    const width = height * .75
    return { x: hole.cx - width / 2, y: hole.cy - r * portraitUp, width, height }
  }
  if (view === 'head') {
    const side = Math.round(Math.max(hole.rx * 3.8, hole.ry * 3.3))
    return { x: hole.cx - side / 2, y: hole.cy - side * .62, width: side, height: side }
  }
  const height = view === 'full' ? imageHeight(id) : Math.round(hole.cy + Math.min(hole.ry * 1.7, hole.rx * 1.86))
  return { x: 0, y: 0, width: imageWidth, height }
}

// Porträttets höjd i ansiktsmått räknat från ansiktets mitt. Bredden blir då ansiktet delat med 0,45.
const portraitDown = 1.7
const portraitUp = 4.2

// Ryms inte en mycket hög luva i porträttet trycks den ihop på höjden ovanför ansiktet. Ansiktet rörs inte.
export function portraitBands(id: string): Band[] {
  const hole = holeFor(id)
  const top = figures[Number(known(id).slice(1)) - 1][0]
  const brow = hole.cy - hole.ry * 1.1
  const boxTop = viewBoxFor(id, 'portratt').y
  const squeeze = top < boxTop ? (brow - boxTop) / (brow - top) : 1
  return [
    { from: brow, to: imageHeight(id), y: brow, height: imageHeight(id) - brow, sx: 1 },
    { from: 0, to: brow, y: brow - brow * squeeze, height: brow * squeeze, sx: 1 }
  ]
}

// Barnets nisse (#590): två tredjedelar så hög, huvudet nästan i full storlek och fötterna på samma linje.
// Bilden ritas i vågräta band: huvudet lika i båda led, sedan en mjuk övergång till en kortare och smalare kropp.
export type Band = { from: number, to: number, y: number, height: number, sx: number }

const childHeight = 2 / 3
const childHead = .9
const childWidth = .72
const steps = 8

export function childBands(id: string): Band[] {
  const hole = holeFor(id)
  const [top, feet] = figures[Number(known(id).slice(1)) - 1]
  const neck = hole.cy + hole.ry * 1.15
  const blend = hole.ry
  const total = (feet - top) * childHeight
  const body = (total - childHead * (neck - top + blend / 2)) / (feet - neck - blend / 2)
  const bands: Band[] = [{ from: 0, to: neck, y: feet - total - childHead * top, height: neck * childHead, sx: childHead }]
  const add = (to: number, sy: number, sx: number) => {
    const above = bands[bands.length - 1]
    bands.push({ from: above.to, to, y: above.y + above.height, height: (to - above.to) * sy, sx })
  }
  for (let i = 0; i < steps; i++) {
    const part = (i + .5) / steps
    add(neck + blend * (i + 1) / steps, childHead + (body - childHead) * part, childHead + (childWidth - childHead) * part)
  }
  add(imageHeight(id), body, childWidth)
  return bands
}

// Fotot fyller hålets omslutande ruta och klipps sedan till hålets form.
export function photoFrame(hole: Hole) {
  return { x: hole.cx - hole.rx, y: hole.cy - hole.ry, width: 2 * hole.rx, height: 2 * hole.ry }
}

export function holeContains(hole: Hole, x: number, y: number) {
  return ((x - hole.cx) / hole.rx) ** 2 + ((y - hole.cy) / hole.ry) ** 2 <= 1
}
