// Poäng på tid (ägaren 2026-12-30, #1218): ett poäng mindre varannan sekund, så att två minuter går från 80 till 20.
// Ej bekräftat: vid annan speltid sprids samma 80 till 20 över hela tiden. Den som inte klarar det får 0, och det avgör anroparen.
/** Poängen för den som klarade det efter `ms` av speltiden `limit`. */
export const timePoints = (ms: number, limit: number) => 80 - Math.floor(60 * Math.min(Math.max(ms, 0), limit) / limit)

// Lika värda spel (ägaren 2026-12-30, #1241 och #1242): ett helt minispel ger högst 80 och oftast 40–60.
export const MAX_POINTS = 80
/** Spel med flera turer: snittet av de turer man hade chansen i. Antalet turer ger då inga fler poäng. */
export const average = (sum: number, turns: number) => turns ? Math.round(sum / turns) : 0
/** Den som visar eller ritar får hälften av bästa gissarens poäng i den rundan (#1397). */
export const showPoints = (best: number) => Math.round(best / 2)
/** Julcharader och Rita-gissa: alla rundor summerade, delat på det man hade chansen till. En runda man visar räknas som en halv. */
export const sharedPoints = (sum: number, guesses: number, shown: number) => average(sum, guesses + shown / 2)
/** Skridskoloppet (#1396): en per skär, två för ett diagonalt, högst 40. Den som når mål får 40 till 0 till efter tiden. */
export const racePoints = (strides: number, ms: number | undefined, limit: number) =>
  Math.min(40, strides) + (ms === undefined ? 0 : 40 - Math.floor(40 * Math.min(Math.max(ms, 0), limit) / limit))
/** Gissa tiden: rätt på sekunden ger 80, en minut fel eller mer 20. */
export const accuracyPoints = (distance: number) => timePoints(distance, 60000)
/** Bokstavsgröten: 4 poäng per löst ord eller mening, 5 för barn. */
export const wordPoints = (solved: number, child: boolean) => Math.min(MAX_POINTS, solved * (child ? 5 : 4))
/** Reaktionsfoto, för den som har haft en bild: 20, och upp till 60 till efter rösterna mot den som fick flest. */
export const votePoints = (votes: number, best: number) => 20 + (best ? Math.round(60 * votes / best) : 0)
/** Säker på det?: en klarad utmaning. Alla turer man har tillsammans ger högst 80. */
export const challengeReward = (turns: number) => Math.floor(MAX_POINTS / Math.max(1, turns))
/** Paketet: den som samlat flest sekunder får 80, de andra i förhållande till det. */
export const parcelPoints = (total: number, best: number) => best ? Math.round(MAX_POINTS * total / best) : 0
/** Would you rather, per fråga. */
export const WYR_POINTS = { answer: 3, hit: 5, guessed: 2 }
