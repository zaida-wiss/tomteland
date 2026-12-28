// Miljöer (bakgrundsbilder) i samma stil, från Leonardo.ai. Filerna ligger i web/public/bakgrunder/.
// Bilden följer platsen (#1116). Platsordningen lottas på servern och har inget med lösningens plats att göra.
export const scenes = {
  by: { tv: 'by', mobile: 'by-m' },
  biblioteket: { tv: 'biblioteket', mobile: 'biblioteket-m' },
  skogsstigen: { tv: 'skogsstigen', mobile: 'skogsstigen-m' },
  tomteverkstaden: { tv: 'tomteverkstaden', mobile: 'tomteverkstaden-m' },
  'frusna-sjon': { tv: 'frusna-sjon', mobile: 'frusna-sjon-m' },
  kyrkan: { tv: 'kyrkan', mobile: 'kyrkan-m' },
  bastun: { tv: 'bastun', mobile: 'bastun-m' },
  pepparkaksbageriet: { tv: 'pepparkaksbageriet', mobile: 'pepparkaksbageriet-m' },
  stallet: { tv: 'stallet', mobile: 'stallet-m' },
  julpostkontoret: { tv: 'julpostkontoret', mobile: 'julpostkontoret-m' },
  auktionssalen: { tv: 'auktionssalen', mobile: 'auktionssalen-m' },
  detektivstugan: { tv: 'detektivstugan', mobile: 'detektivstugan-m' }
} as const

export type Scene = keyof typeof scenes

/** Vad som har hänt har en egen bild per sorts händelse (#1122), i web/public/handelser/. Mobilen visar den beskuren. */
export const events = ['theft', 'disappearance', 'murder', 'kidnapping'] as const

/** Mysteriets platsnamn -> miljö. */
export const placeScenes: Record<string, Scene> = {
  torget: 'by', 'gamla biblioteket': 'biblioteket', skogsstigen: 'skogsstigen', verkstaden: 'tomteverkstaden',
  'frusna sjön': 'frusna-sjon', kyrkan: 'kyrkan', bastun: 'bastun', pepparkaksbageriet: 'pepparkaksbageriet',
  stallet: 'stallet', julpostkontoret: 'julpostkontoret'
}

/** Platsens namn, så att man ser var i spelet man är (#1103). */
export const placeNames: Record<Scene, string> = {
  by: 'Byn', biblioteket: 'Biblioteket', skogsstigen: 'Skogsstigen', tomteverkstaden: 'Tomteverkstaden',
  'frusna-sjon': 'Frusna sjön', kyrkan: 'Kyrkan', bastun: 'Bastun', pepparkaksbageriet: 'Pepparkaksbageriet', stallet: 'Renstallet',
  julpostkontoret: 'Julpostkontoret', auktionssalen: 'Auktionssalen', detektivstugan: 'Detektivstugan'
}

// Reserv för spel som sparades innan platsordningen fanns.
const byPhase: Record<string, Scene> = {
  'round-2': 'biblioteket', 'round-3': 'skogsstigen', 'round-4': 'tomteverkstaden',
  'round-5': 'frusna-sjon', 'round-6': 'kyrkan', 'round-7': 'bastun', 'round-8': 'pepparkaksbageriet',
  'round-9': 'stallet', 'round-10': 'julpostkontoret'
}

export function sceneFor(phase?: string): Scene {
  return (phase && byPhase[phase]) || 'by'
}

/** Under auktionen visas auktionssalen (#598), och i detektivstugan stugan (#1117), var i spelet man än är. */
export function sceneAt(phase: string | undefined, auction: boolean, cabin = false, place?: string): Scene {
  return auction ? 'auktionssalen' : cabin ? 'detektivstugan' : (place && placeScenes[place]) || sceneFor(phase)
}
