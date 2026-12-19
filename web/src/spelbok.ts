// Spelarens privata anteckningar. De sparas bara i telefonens lager och skickas aldrig till servern eller TV:n.
export type Lager = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export function spelbok(lager: Lager, rum: string) {
  const nyckel = 'tomteland:spelbok:' + rum
  // Ett spel fungerar även när webbläsarens lager är avstängt.
  const forsok = <T,>(fallback: T, gor: () => T) => { try { return gor() } catch { return fallback } }
  return {
    las: () => forsok('', () => lager.getItem(nyckel) ?? ''),
    skriv: (text: string) => forsok(undefined, () => text ? lager.setItem(nyckel, text) : lager.removeItem(nyckel)),
    rensa: () => forsok(undefined, () => lager.removeItem(nyckel))
  }
}
