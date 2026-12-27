// Klippen heter efter plats i listan, så att filen finns säger inte att den läser rätt text (#706).
export function behoverSkapas(finns, inlast, text) {
  return !finns || inlast !== text
}

// Charadklippens lista får bara innehålla charadklipp (#888). Övriga nisseklipp har en egen.
export function klippfil(id) {
  if (id.startsWith('berattare-')) return 'berattare-klipp.json'
  return id.startsWith('charad-') ? 'charad-klipp.json' : 'nisse-klipp.json'
}
