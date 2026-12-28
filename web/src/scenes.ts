// Miljöer (bakgrundsbilder) i samma stil, från Leonardo.ai. Filerna ligger i web/public/bakgrunder/.
// Kopplingen fas -> miljö är en platshållare tills mysteriets platser är definierade.
export const scenes = {
  by: { tv: 'by', mobile: 'by-m' },
  biblioteket: { tv: 'biblioteket', mobile: 'biblioteket-m' },
  skogsstigen: { tv: 'skogsstigen', mobile: 'skogsstigen-m' },
  tomteverkstaden: { tv: 'tomteverkstaden', mobile: 'tomteverkstaden-m' },
  'frusna-sjon': { tv: 'frusna-sjon', mobile: 'frusna-sjon-m' },
  kyrkan: { tv: 'kyrkan', mobile: 'kyrkan-m' },
  auktionssalen: { tv: 'auktionssalen', mobile: 'auktionssalen-m' },
  detektivstugan: { tv: 'detektivstugan', mobile: 'detektivstugan-m' }
} as const

export type Scene = keyof typeof scenes

/** Vad som har hänt har en egen bild per sorts händelse (#1122), i web/public/handelser/. Mobilen visar den beskuren. */
export const events = ['theft', 'disappearance', 'murder', 'kidnapping'] as const

/** Platsens namn, så att man ser var i spelet man är (#1103). */
export const placeNames: Record<Scene, string> = {
  by: 'Byn', biblioteket: 'Biblioteket', skogsstigen: 'Skogsstigen', tomteverkstaden: 'Tomteverkstaden',
  'frusna-sjon': 'Frusna sjön', kyrkan: 'Kyrkan', auktionssalen: 'Auktionssalen', detektivstugan: 'Detektivstugan'
}

const byPhase: Record<string, Scene> = {
  'round-2': 'biblioteket', 'round-3': 'skogsstigen', 'round-4': 'tomteverkstaden',
  'round-5': 'frusna-sjon', 'round-6': 'kyrkan',
  // Fler platsbilder saknas än; miljöerna återanvänds.
  'round-7': 'biblioteket', 'round-8': 'skogsstigen', 'round-9': 'tomteverkstaden', 'round-10': 'frusna-sjon'
}

export function sceneFor(phase?: string): Scene {
  return (phase && byPhase[phase]) || 'by'
}

/** Under auktionen visas auktionssalen (#598) och i detektivstugan stugan (#1117), var i spelet man än är. */
export function sceneAt(phase: string | undefined, auction: boolean, cabin = false): Scene {
  return auction ? 'auktionssalen' : cabin ? 'detektivstugan' : sceneFor(phase)
}
