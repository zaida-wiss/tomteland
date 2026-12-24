// Klippen heter efter plats i listan, så att filen finns säger inte att den läser rätt text (#706).
export function behoverSkapas(finns, inlast, text) {
  return !finns || inlast !== text
}
