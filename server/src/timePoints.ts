// Poäng på tid (ägaren 2026-12-30, #1218): ett poäng mindre varannan sekund, så att två minuter går från 80 till 20.
// Ej bekräftat: vid annan speltid sprids samma 80 till 20 över hela tiden. Den som inte klarar det får 0, och det avgör anroparen.
/** Poängen för den som klarade det efter `ms` av speltiden `limit`. */
export const timePoints = (ms: number, limit: number) => 80 - Math.floor(60 * Math.min(Math.max(ms, 0), limit) / limit)
