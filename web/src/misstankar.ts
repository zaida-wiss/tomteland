import type { Lager } from './spelbok'

// Spelarens privata bedömning av varje nisse. Omarkerad (null) tills spelaren tagit ställning.
// 0 betyder fri från misstanke, 1–5 är misstankegrader. Sparas bara i telefonens lager och skickas aldrig vidare.
export const GRADER = [
  { varde: 0, namn: 'Fri från misstanke' },
  { varde: 1, namn: 'Misstankegrad 1' },
  { varde: 2, namn: 'Misstankegrad 2' },
  { varde: 3, namn: 'Misstankegrad 3' },
  { varde: 4, namn: 'Misstankegrad 4' },
  { varde: 5, namn: 'Misstankegrad 5' }
] as const

export type Grad = number | null

const giltig = (n: unknown): n is number => GRADER.some(grad => grad.varde === n)

export function misstankar(lager: Lager, rum: string) {
  const nyckel = 'tomteland:misstankar:' + rum
  const forsok = <T,>(fallback: T, gor: () => T) => { try { return gor() } catch { return fallback } }
  const lasAlla = (): Record<string, number> => forsok({}, () => {
    const sparat: unknown = JSON.parse(lager.getItem(nyckel) ?? '{}')
    return sparat && typeof sparat === 'object' ? sparat as Record<string, number> : {}
  })
  return {
    las: (antal: number): Grad[] => Array.from({ length: antal }, (_, plats) => { const n = lasAlla()[plats]; return giltig(n) ? n : null }),
    satt: (plats: number, grad: Grad) => {
      if (!Number.isInteger(plats) || plats < 0 || (grad !== null && !giltig(grad))) return
      const alla = lasAlla()
      if (grad === null) delete alla[plats]; else alla[plats] = grad
      forsok(undefined, () => Object.keys(alla).length ? lager.setItem(nyckel, JSON.stringify(alla)) : lager.removeItem(nyckel))
    },
    rensa: () => forsok(undefined, () => lager.removeItem(nyckel))
  }
}

// Ordning att visa nissarna i: högst grad först, alfabetiskt inom samma grad. Omarkerade ligger före de som är fria (0).
export function sortera(namn: string[], grader: Grad[]): number[] {
  const vikt = (plats: number) => grader[plats] === null || grader[plats] === undefined ? 0.5 : grader[plats]!
  return namn.map((_, plats) => plats).sort((a, b) => vikt(b) - vikt(a) || namn[a].localeCompare(namn[b], 'sv'))
}
