import type { Lager } from './spelbok'

// Spelarens privata bedömning av varje nisse: utesluten, neutral eller tre nivåer av misstanke.
// Sparas bara i telefonens lager och skickas aldrig till servern, TV:n eller andra spelare.
export const NIVAER = [
  { varde: -1, symbol: '✖', namn: 'Utesluten' },
  { varde: 0, symbol: '○', namn: 'Neutral' },
  { varde: 1, symbol: '❶', namn: 'Lite misstänkt' },
  { varde: 2, symbol: '❷', namn: 'Misstänkt' },
  { varde: 3, symbol: '❸', namn: 'Starkt misstänkt' }
] as const

const giltig = (n: unknown): n is number => NIVAER.some(nivå => nivå.varde === n)

export function misstankar(lager: Lager, rum: string) {
  const nyckel = 'tomteland:misstankar:' + rum
  const forsok = <T,>(fallback: T, gor: () => T) => { try { return gor() } catch { return fallback } }
  const lasAlla = (): Record<string, number> => forsok({}, () => {
    const sparat: unknown = JSON.parse(lager.getItem(nyckel) ?? '{}')
    return sparat && typeof sparat === 'object' ? sparat as Record<string, number> : {}
  })
  return {
    las: (antal: number) => Array.from({ length: antal }, (_, plats) => { const n = lasAlla()[plats]; return giltig(n) ? n : 0 }),
    satt: (plats: number, nivå: number) => {
      if (!Number.isInteger(plats) || plats < 0 || !giltig(nivå)) return
      const alla = lasAlla()
      if (nivå === 0) delete alla[plats]; else alla[plats] = nivå
      forsok(undefined, () => Object.keys(alla).length ? lager.setItem(nyckel, JSON.stringify(alla)) : lager.removeItem(nyckel))
    },
    rensa: () => forsok(undefined, () => lager.removeItem(nyckel))
  }
}
