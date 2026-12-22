import type { Lager } from './spelbokslager'

// Spelarens privata bedömning av varje nisse. Alla börjar på grad 3 (ägaren).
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
export const START: Grad = 3

const giltig = (n: unknown): n is number => GRADER.some(grad => grad.varde === n)

export function misstankar(lager: Lager, rum: string) {
  const nyckel = 'tomteland:misstankar:' + rum
  const forsok = <T,>(fallback: T, gor: () => T) => { try { return gor() } catch { return fallback } }
  const lasAlla = (): Record<string, number> => forsok({}, () => {
    const sparat: unknown = JSON.parse(lager.getItem(nyckel) ?? '{}')
    return sparat && typeof sparat === 'object' ? sparat as Record<string, number> : {}
  })
  return {
    las: (antal: number): Grad[] => Array.from({ length: antal }, (_, plats) => { const n = lasAlla()[plats]; return giltig(n) ? n : START }),
    satt: (plats: number, grad: Grad) => {
      if (!Number.isInteger(plats) || plats < 0 || !giltig(grad)) return
      const alla = lasAlla()
      if (grad === START) delete alla[plats]; else alla[plats] = grad
      forsok(undefined, () => Object.keys(alla).length ? lager.setItem(nyckel, JSON.stringify(alla)) : lager.removeItem(nyckel))
    },
    rensa: () => forsok(undefined, () => lager.removeItem(nyckel))
  }
}

// Ordning att visa nissarna i: högst grad först, alfabetiskt inom samma grad.
export function sortera(namn: string[], grader: Grad[]): number[] {
  return namn.map((_, plats) => plats).sort((a, b) => (grader[b] ?? START) - (grader[a] ?? START) || namn[a].localeCompare(namn[b], 'sv'))
}
