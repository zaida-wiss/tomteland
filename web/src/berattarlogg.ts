// Allt berättaren sagt i spelet, i ordning. Ligger bara i telefonens lager, som detektivboken, och finns kvar efter återanslutning (#346).
import type { Lager } from './spelbokslager'

export function berattarlogg(lager: Lager, rum: string) {
  const nyckel = 'tomteland:berattare:' + rum
  const forsok = <T,>(fallback: T, gor: () => T) => { try { return gor() } catch { return fallback } }
  const las = () => forsok<string[]>([], () => JSON.parse(lager.getItem(nyckel) ?? '[]') as string[])
  return {
    las,
    // Samma replik två gånger i rad (till exempel vid återanslutning) sparas bara en gång.
    lagg: (text: string) => {
      const repliker = las()
      if (repliker[repliker.length - 1] === text) return
      forsok(undefined, () => lager.setItem(nyckel, JSON.stringify([...repliker, text])))
    },
    rensa: () => forsok(undefined, () => lager.removeItem(nyckel))
  }
}
