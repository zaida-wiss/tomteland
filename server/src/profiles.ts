import { randomInt } from 'node:crypto'
import type { ElfProfile } from '@tomteland/shared'
import type { Session } from './store.js'

const outfits = Array.from({ length: 30 }, (_, i) => 'N' + String(i + 1).padStart(2, '0'))

// Påhittade, tokiga nissenamn som lottas ut när spelaren inte skrivit något eget namn.
const silly = [
  'Kaos-Nisse', 'Busnisse', 'Pyjamas-Nisse', 'Pepparkaksnisse', 'Gröttnisse', 'Lussekattsnisse',
  'Snöbollsnisse', 'Kanelnisse', 'Glitternisse', 'Skorstensnisse', 'Julskinksnisse', 'Pulkanisse',
  'Knäcknisse', 'Glöggnisse', 'Tomtebloss-Nisse', 'Granbarrsnisse', 'Ljusnisse', 'Mjölkmustaschnisse',
  'Slädnisse', 'Fnattnisse', 'Risgrynsnisse', 'Prutt-Nisse', 'Fniss-Nisse', 'Rabalder-Nisse',
  'Hoppsan-Nisse', 'Plums-Nisse', 'Bråknisse', 'Sockernisse', 'Tjosan-Nisse', 'Snurrnisse'
]

function sillyName(taken: string[]) {
  const free = silly.filter(name => !taken.includes(name))
  return free.length ? free[randomInt(free.length)] : `Stora ${silly[randomInt(silly.length)]}`
}

/** Allocate once per seat. Joining order and outfit survive a restart in the session document. */
export function assignProfiles(session: Session) {
  const profiles = { ...session.profiles }
  const available = outfits.filter(id => !Object.values(profiles).some(profile => profile.id === id))
  for (const [index, member] of Object.keys(session.members).entries()) {
    if (profiles[member]) {
      if (!profiles[member].name) profiles[member] = { ...profiles[member], name: sillyName(Object.values(profiles).map(p => p.name)) }
      continue
    }
    const [id] = available.splice(randomInt(available.length), 1)
    profiles[member] = { id, seat: index + 1, name: sillyName(Object.values(profiles).map(p => p.name)) }
  }
  return profiles
}

export function roster(session: Session, online: ReadonlyMap<string, unknown>, only?: string): ElfProfile[] {
  const game = session.game
  return Object.entries(session.profiles ?? {})
    .filter(([member]) => !only || only === member)
    .map(([member, profile]) => ({
      id: profile.id,
      seat: profile.seat,
      name: profile.name,
      ...(profile.face && { face: profile.face }),
      coins: game?.left.includes(member) ? 0 : game?.coins?.[member] ?? 0,
      status: game?.left.includes(member) ? 'left' : online.has(member) ? 'online' : 'offline'
    }))
}
