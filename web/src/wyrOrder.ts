// Fisher–Yates: vilket alternativ som ligger i vilken ruta på telefonen slumpas, så att ingen lär sig var ett drag brukar ligga.
export function blandaOrdning(antal: number, slump: () => number = Math.random): number[] {
  const ordning = Array.from({ length: antal }, (_, i) => i)
  for (let i = ordning.length - 1; i > 0; i--) {
    const j = Math.floor(slump() * (i + 1));
    [ordning[i], ordning[j]] = [ordning[j], ordning[i]]
  }
  return ordning
}
