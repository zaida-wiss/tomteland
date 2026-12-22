import { randomInt } from 'node:crypto'
import type { ElfProfile } from '@tomteland/shared'
import type { Session } from './store.js'

const outfits = Array.from({ length: 30 }, (_, i) => 'N' + String(i + 1).padStart(2, '0'))

// Påhittade, tokiga nissenamn som lottas ut när spelaren inte skrivit något eget namn.
const silly = [
  'Kaos-Nisse', 'Bus-Nisse', 'Pyjamas-Nisse', 'Pepparkaks-Nisse', 'Gröt-Nisse', 'Lussekatts-Nisse',
  'Snöbolls-Nisse', 'Kanel-Nisse', 'Glitter-Nisse', 'Skorstens-Nisse', 'Julskinks-Nisse', 'Pulka-Nisse',
  'Knäck-Nisse', 'Glögg-Nisse', 'Tomtebloss-Nisse', 'Granbarrs-Nisse', 'Ljus-Nisse', 'Mjölkmustasch-Nisse',
  'Släd-Nisse', 'Fnatt-Nisse', 'Risgryns-Nisse', 'Prutt-Nisse', 'Fniss-Nisse', 'Rabalder-Nisse',
  'Hoppsan-Nisse', 'Plums-Nisse', 'Bråk-Nisse', 'Socker-Nisse', 'Tjosan-Nisse', 'Snurr-Nisse'
]

export function sillyName(taken: string[]) {
  const used = new Set(taken.map(name => name.toLowerCase()))
  const free = silly.filter(name => !used.has(name.toLowerCase()))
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
      ...(profile.photo && { photo: profile.photo }),
      coins: game?.left.includes(member) ? 0 : game?.coins?.[member] ?? 0,
      status: game?.left.includes(member) ? 'left' : online.has(member) ? 'online' : 'offline'
    }))
}

/** Eget spelnamn: trimmat, utan styrtecken, högst 20 tecken. */
export function cleanName(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return
  const name = raw.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 20).trim()
  return name || undefined
}

const maxPhoto = 100000

/** Egen bild: bara en liten jpeg som data-adress, aldrig någon annan adress eller filtyp. */
export function validPhoto(raw: unknown): raw is string {
  return typeof raw === 'string' && raw.length <= maxPhoto &&
    /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(raw)
}

/** Tar bort alla egna bilder (namn och nissar behålls). Anropas när spelet är slut. */
export function withoutPhotos(profiles: Session['profiles']): Session['profiles'] {
  if (!profiles) return profiles
  return Object.fromEntries(Object.entries(profiles).map(([member, profile]) => {
    const { photo, ...rest } = profile
    void photo
    return [member, rest]
  }))
}
