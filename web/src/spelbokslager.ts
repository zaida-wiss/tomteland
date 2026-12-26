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

// #847: anteckningarna är en punktlista där varje rad är en punkt.
export const punkta = (text: string) => text ? text.split('\n').map(rad => '• ' + rad.replace(/^• ?/, '')).join('\n') : ''

// Texten och markörens plats efter en ändring i fältet. Raderas en punkts mellanslag går raden upp i raden ovanför.
export function skrivPunkter(varde: string, markor: number, raderar: boolean) {
  let fore = varde.slice(0, markor)
  const efter = varde.slice(markor)
  if (raderar && !efter.startsWith(' ')) {
    if (fore.endsWith('\n•')) fore = fore.slice(0, -2)
    else if (fore === '•' && !efter) fore = ''
  }
  return { text: punkta(fore + efter), markor: punkta(fore).length }
}
