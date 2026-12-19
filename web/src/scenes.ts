// Miljöer (bakgrundsbilder) i samma stil, från Leonardo.ai. Filerna ligger i web/public/bakgrunder/.
// Kopplingen fas -> miljö är en platshållare tills mysteriets platser är definierade.
export const scenes = {
  by: { tv: 'by', mobile: 'by-m' },
  biblioteket: { tv: 'biblioteket', mobile: 'biblioteket-m' },
  skogsstigen: { tv: 'skogsstigen', mobile: 'skogsstigen-m' },
  tomteverkstaden: { tv: 'tomteverkstaden', mobile: 'tomteverkstaden-m' },
  'frusna-sjon': { tv: 'frusna-sjon', mobile: 'frusna-sjon-m' },
  kyrkan: { tv: 'kyrkan', mobile: 'kyrkan-m' }
} as const

export type Scene = keyof typeof scenes

const byPhase: Record<string, Scene> = {
  'round-1': 'biblioteket', 'round-2': 'skogsstigen', 'round-3': 'tomteverkstaden',
  'round-4': 'frusna-sjon', 'round-5': 'kyrkan'
}

export function sceneFor(phase?: string): Scene {
  return (phase && byPhase[phase]) || 'by'
}
