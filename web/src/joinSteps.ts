import type { Level } from '@tomteland/shared'

/** Det som är gjort i anslutningen (#899). Sparas på telefonen tills man är inne i lobbyn, så att en omladdning inte börjar om. */
export type JoinProgress = { photoDone?: boolean, raw?: string, name?: string, level?: Level, picked?: boolean }
export type JoinStep = 'photo' | 'name' | 'nisse' | 'face' | 'arrive'

// Ordningen står i NISSAR_SPEC (Anslutningen). `raw` är fotot innan ansiktet har placerats i nissen.
export function joinStep({ photoDone, raw, name, level, picked }: JoinProgress): JoinStep {
  if (!photoDone) return 'photo'
  if (!name || !level) return 'name'
  if (!picked) return 'nisse'
  return raw ? 'face' : 'arrive'
}
