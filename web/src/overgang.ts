// Alvens övergångsfilmer (web/public/overgang/) spelas på TV:n när spelet byter fas:
//   'snurr'    = alven snurrar och blinkar åt spelarna (spelet startar, finalen börjar)
//   'vandring' = alven går förbi med lyktan (en runda börjar)
// Aldrig vid första visningen (till exempel när sidan laddas om mitt i spelet).
export type Overgang = 'snurr' | 'vandring'

export function overgangFor(forra: string | undefined, nya: string | undefined): Overgang | undefined {
  if (!forra || !nya || forra === nya) return undefined
  if (nya === 'final' || (forra === 'lobby' && nya === 'intro')) return 'snurr'
  if (nya.startsWith('round-')) return 'vandring'
  return undefined
}
