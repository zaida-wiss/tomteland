// Julcharader och Rita-gissa (ägaren 2026-12-28, #1201): den som gissar rätt sist får mindre. Siffrorna är ej bekräftade.
/** Poängen för en rätt gissning. `rank` är hur många som gissat samma ord rätt före, i den ordning servern tog emot dem. */
export const guessReward = (rank: number) => Math.max(20, 80 - 10 * rank)
