import type { Lager } from './spelbokslager'

// Spelarens privata bedömning av varje nisse, föremål, plats och motiv (#576). Alla börjar på grad 3 (ägaren).
// 0 betyder fri från misstanke, 1–5 är misstankegrader. Sparas bara i telefonens lager och skickas aldrig vidare.
export const GRADER = [
  { varde: 0, namn: 'Fri från misstanke' },
  { varde: 1, namn: 'Misstankegrad 1' },
  { varde: 2, namn: 'Misstankegrad 2' },
  { varde: 3, namn: 'Misstankegrad 3' },
  { varde: 4, namn: 'Misstankegrad 4' },
  { varde: 5, namn: 'Misstankegrad 5' }
] as const

export type Grad = number
export type Kategori = 'culprit' | 'item' | 'place' | 'motive'
export const START: Grad = 3

const giltig = (n: unknown): n is number => GRADER.some(grad => grad.varde === n)

export function misstankar(lager: Lager, rum: string) {
  const nyckel = 'tomteland:misstankar:' + rum
  const forsok = <T,>(fallback: T, gor: () => T) => { try { return gor() } catch { return fallback } }
  const objekt = (varde: unknown) => varde && typeof varde === 'object' ? varde as Record<string, unknown> : {}
  const lasAlla = () => forsok<Record<string, unknown>>({}, () => objekt(JSON.parse(lager.getItem(nyckel) ?? '{}')))
  // Nissarnas grader ligger ytterst, som före #576, så att redan sparade grader gäller. De andra har var sin del under kategorins namn.
  const del = (alla: Record<string, unknown>, kategori: Kategori) => kategori === 'culprit' ? alla : objekt(alla[kategori])
  return {
    las: (antal: number, kategori: Kategori = 'culprit'): Grad[] => {
      const grader = del(lasAlla(), kategori)
      return Array.from({ length: antal }, (_, plats) => { const n = grader[plats]; return giltig(n) ? n : START })
    },
    satt: (plats: number, grad: Grad, kategori: Kategori = 'culprit') => {
      if (!Number.isInteger(plats) || plats < 0 || !giltig(grad)) return
      const alla = lasAlla()
      const grader = del(alla, kategori)
      if (grad === START) delete grader[plats]; else grader[plats] = grad
      if (kategori !== 'culprit') {
        if (Object.keys(grader).length) alla[kategori] = grader; else delete alla[kategori]
      }
      forsok(undefined, () => Object.keys(alla).length ? lager.setItem(nyckel, JSON.stringify(alla)) : lager.removeItem(nyckel))
    },
    rensa: () => forsok(undefined, () => lager.removeItem(nyckel))
  }
}

// Ordning att visa nissarna i: högst grad först, alfabetiskt inom samma grad.
export function sortera(namn: string[], grader: Grad[]): number[] {
  return namn.map((_, plats) => plats).sort((a, b) => (grader[b] ?? START) - (grader[a] ?? START) || namn[a].localeCompare(namn[b], 'sv'))
}
