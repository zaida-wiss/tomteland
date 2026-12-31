import { randomInt } from 'node:crypto'
import type { ElfProfile } from '@tomteland/shared'
import type { Game } from './engine.js'
import { allergyRows } from './allergies.js'
import { NISSAR } from './nisseTexter.js'
import type { Session } from './store.js'

const outfits = Array.from({ length: 30 }, (_, i) => 'N' + String(i + 1).padStart(2, '0'))

// Namnet följer kroppen (beslut 2026-12-28): N01–N30 har var sitt fast namn.
export const bodyName = (id: string): string | undefined => NISSAR[id]?.namn

/** Det fasta namnet på en annan kropp går aldrig att ta som eget, för det följer med den kroppen. */
export const isOthersName = (name: string, id: string) =>
  Object.entries(NISSAR).some(([other, nisse]) => other !== id && nisse.namn.toLowerCase() === name.toLowerCase())

/** Vid kroppsbyte byts namnet med. Bara i Bara minispel ligger ett eget namn kvar. */
export function newBody(profile: { id: string, name: string }, id: string, mini: boolean) {
  return { id, name: mini && profile.name !== bodyName(profile.id) ? profile.name : bodyName(id) ?? profile.name }
}

/** Hela spelet börjar alltid med kroppens namn, så att inget eget namn följer med in i mysteriet. */
export function withBodyNames(profiles: Session['profiles']): Session['profiles'] {
  return profiles && Object.fromEntries(Object.entries(profiles).map(([member, profile]) =>
    [member, { ...profile, name: bodyName(profile.id) ?? profile.name }]))
}

// Påhittade, tokiga nissenamn att slumpa eller bläddra bland i Bara minispel.
export const NISSE_NAMES = [
  'Kaos-Nisse', 'Bus-Nisse', 'Pyjamas-Nisse', 'Pepparkaks-Nisse', 'Gröt-Nisse', 'Lussekatts-Nisse',
  'Snöbolls-Nisse', 'Kanelbulle-Nisse', 'Glitterbombs-Nisse', 'Skorstens-Nisse', 'Julskinks-Nisse', 'Pulka-Nisse',
  'Knäckfinger-Nisse', 'Glöggmuggs-Nisse', 'Tomtebloss-Nisse', 'Granbarrs-Nisse', 'Ljusstumps-Nisse', 'Mjölkmustasch-Nisse',
  'Släd-Nisse', 'Fnatt-Nisse', 'Risgryns-Nisse', 'Prutt-Nisse', 'Fniss-Nisse', 'Rabalder-Nisse',
  'Hoppsan-Nisse', 'Plums-Nisse', 'Bråk-Nisse', 'Socker-Nisse', 'Tjosan-Nisse', 'Snurr-Nisse'
]

export function sillyName(taken: string[]) {
  const used = new Set(taken.map(name => name.toLowerCase()))
  const free = NISSE_NAMES.filter(name => !used.has(name.toLowerCase()))
  return free.length ? free[randomInt(free.length)] : `Stora ${NISSE_NAMES[randomInt(NISSE_NAMES.length)]}`
}

/** Allocate once per seat. Joining order and outfit survive a restart in the session document. */
export function assignProfiles(session: Session) {
  const profiles = { ...session.profiles }
  const available = outfits.filter(id => !Object.values(profiles).some(profile => profile.id === id))
  for (const [index, member] of Object.keys(session.members).entries()) {
    if (profiles[member]) {
      if (!profiles[member].name) profiles[member] = { ...profiles[member], name: bodyName(profiles[member].id)! }
      continue
    }
    const [id] = available.splice(randomInt(available.length), 1)
    profiles[member] = { id, seat: index + 1, name: bodyName(id)! }
  }
  return profiles
}

/** I lobbyn räknas man först när man har valt vuxen eller barn (#544). När spelet har startat är alla medlemmar med. */
export function isPlayer(session: Session, member: string) {
  return session.game && session.game.phase !== 'lobby' ? session.game.players.includes(member) : !!session.profiles?.[member]?.level
}

/** Har skannat mitt i spelet men är inte med än (#1317). */
export const isArriving = (session: Session, member: string) =>
  !!session.game && session.game.phase !== 'lobby' && !session.game.players.includes(member)

/** Platsnumren följer spelets ordning, också för dem som kom in efter start. De som väntar står sist. */
export function seated(session: Session, game: Game): Session['profiles'] {
  const { profiles } = session
  if (!profiles || game.phase === 'lobby') return profiles
  let next = game.players.length
  return Object.fromEntries(Object.keys(session.members).filter(member => profiles[member]).map(member => {
    const index = game.players.indexOf(member)
    return [member, { ...profiles[member]!, seat: index < 0 ? ++next : index + 1 }]
  }))
}

/** Vid start: den som inte har valt är inte med. Platserna numreras om från 1, som i spelet. */
export function onlyPlayers(session: Session): Session {
  const chosen = Object.keys(session.members).filter(member => session.profiles?.[member]?.level)
  return {
    ...session,
    members: Object.fromEntries(chosen.map(member => [member, session.members[member]])),
    profiles: Object.fromEntries(chosen.map((member, index) => [member, { ...session.profiles![member], seat: index + 1 }]))
  }
}

// Bläddring (svep och pilar, #246): nästa lediga i listan, runt i ring. Står den man har inte i listan börjar man i en ände.
function stepFree(list: string[], current: number, taken: Set<string>, step: 1 | -1) {
  let index = current < 0 ? (step === 1 ? -1 : 0) : current
  for (let i = 0; i < list.length; i++) {
    index = (index + step + list.length) % list.length
    if (!taken.has(list[index].toLowerCase())) return list[index]
  }
}

export function stepOutfit(current: string, taken: string[], step: 1 | -1) {
  return stepFree(outfits, outfits.indexOf(current), new Set(taken.map(id => id.toLowerCase())), step) ?? current
}

export function stepName(current: string, taken: string[], step: 1 | -1) {
  return stepFree(NISSE_NAMES, NISSE_NAMES.indexOf(current), new Set(taken.map(name => name.toLowerCase())), step) ?? current
}

/** Föregående och nästa lediga figur, så att kanten av dem kan visas i svepet. */
export function nearOutfits(session: Session, member: string): [string, string] | undefined {
  const profile = session.profiles?.[member]
  if (!profile || (session.game && session.game.phase !== 'lobby' && !isArriving(session, member))) return
  const taken = Object.entries(session.profiles ?? {}).filter(([m]) => m !== member).map(([, p]) => p.id)
  return [stepOutfit(profile.id, taken, -1), stepOutfit(profile.id, taken, 1)]
}

export function roster(session: Session, online: ReadonlyMap<string, unknown>, only?: string): ElfProfile[] {
  const game = session.game
  return Object.entries(session.profiles ?? {})
    .filter(([member]) => only ? only === member : isPlayer(session, member))
    .map(([member, profile]) => ({
      id: profile.id,
      seat: profile.seat,
      name: profile.name,
      ...(profile.playerName && { playerName: profile.playerName }),
      ...(profile.level && { level: profile.level }),
      ...(profile.face && { face: profile.face }),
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

/** Tar bort de riktiga namnen (nissenamn och nissar behålls). Ett avslutat spels namn raderas senast vid midnatt. */
export function withoutPlayerNames(profiles: Session['profiles']): Session['profiles'] {
  if (!profiles) return profiles
  return Object.fromEntries(Object.entries(profiles).map(([member, profile]) => {
    const { playerName, ...rest } = profile
    void playerName
    return [member, rest]
  }))
}

/** Valet vuxen eller barn sparas inte efter att spelet är slut. Löste ingen mysteriet fortsätter spelet, och då behövs det. */
export function withoutLevels(profiles: Session['profiles'], game: Game): Session['profiles'] {
  if (!profiles || (!game.winner && !game.solved?.length)) return profiles
  return Object.fromEntries(Object.entries(profiles).map(([member, profile]) => {
    const { level, ...rest } = profile
    void level
    return [member, rest]
  }))
}

function shuffle<T>(values: T[]) {
  const result = [...values]
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    const previous = result[i]
    result[i] = result[j]
    result[j] = previous
  }
  return result
}

// Index i profiltabellen, inte synliga namn. Vana, plats och föremål
// slås upp med samma radnummer så att de aldrig lottas isär.
const column = (size = 30) => shuffle(Array.from({ length: 30 }, (_, i) => i % size))

function pairs(size: number) {
  // Använd varje drag en gång per varv. Blanda därefter hela par.
  const result: [number, number][] = []
  const ids = Array.from({ length: size }, (_, i) => i)
  while (result.length < 30) {
    const round = shuffle(ids)
    for (let i = 0; i < size && result.length < 30; i += 2) {
      result.push([round[i], round[i + 1]])
    }
  }
  return shuffle(result)
}

function drawVillagers(session: Session) {
  const players = Object.values(session.profiles ?? {}).sort((a, b) => a.seat - b.seat)
  const ids = shuffle(outfits.filter(id => !players.some(p => p.id === id)))
  const jobs = column()
  const qualities = column()
  const habits = column()
  const uncommon = pairs(8)
  const common = pairs(4)
  const dislikes = pairs(4)
  const hobbies = column(5)
  const fears = column(10)
  const favorites = column(10)
  const allergies = column()
  const allergic = allergyRows()
  return [...players.map(p => p.id), ...ids].map((id, i) => ({
    id,
    name: players[i]?.name ?? bodyName(id)!,
    job: jobs[i], quality: qualities[i], habitRow: habits[i],
    uncommon: uncommon[i], common: common[i], dislikes: dislikes[i],
    hobby: hobbies[i], fear: fears[i], favorite: favorites[i], allergy: allergic[allergies[i]]
  }))
}

export type Villager = ReturnType<typeof drawVillagers>[number]

export function roundProfiles(session: Session): Villager[] {
  return session.villagers ?? drawVillagers(session)
}

// Varje nisse N01–N30 har en egen bild, så tärningen väljer bland alla 30.
export function nextOutfit(taken: string[]) {
  const picture = (id: string) => Number(id.slice(1)) - 1
  const used = new Set(taken.map(picture))
  const free = outfits.filter(id => !used.has(picture(id)))
  return free[randomInt(free.length)]
}
