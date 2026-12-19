// De fyra berättar-alvarna (beslutet 2026-12-19, ärende #105): två kvinnliga och två manliga.
// Spelet slumpar fram en alv per spel. Tills målade alvbilder finns (docs/design/ALV_BILDKRAV.md) ritas de som SVG.
export type Alv = {
  id: string, namn: string, kon: 'kvinna' | 'man',
  hatt: string, rock: string, har: string, harLangd: 'kort' | 'lang', skagg: boolean
}

export const alvar: Alv[] = [
  { id: 'linnea', namn: 'Linnea', kon: 'kvinna', hatt: '#2d5d49', rock: '#7a2330', har: '#7a4a2a', harLangd: 'lang', skagg: false },
  { id: 'saga', namn: 'Saga', kon: 'kvinna', hatt: '#8b1e20', rock: '#1f3b57', har: '#e0b060', harLangd: 'kort', skagg: false },
  { id: 'birk', namn: 'Birk', kon: 'man', hatt: '#1f3b57', rock: '#2d5d49', har: '#8a8f98', harLangd: 'kort', skagg: true },
  { id: 'alder', namn: 'Alder', kon: 'man', hatt: '#c8962f', rock: '#6b4426', har: '#5a3a22', harLangd: 'kort', skagg: false }
]

// Samma frö ger alltid samma alv. Saknat frö ger första alven.
export function alvFor(seed?: string): Alv {
  if (!seed) return alvar[0]
  let hash = 0
  for (const ch of seed) hash = (Math.imul(hash, 31) + ch.charCodeAt(0)) >>> 0
  return alvar[hash % alvar.length]
}
