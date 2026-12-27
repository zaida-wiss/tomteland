import { sha256 } from '@noble/hashes/sha2.js'
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js'
import { spelbok } from './spelbokslager'
import { berattarlogg } from './berattarlogg'
import { misstankar } from './misstankar'
import type { JoinProgress } from './joinSteps'

// Utvecklingsvyns extra mobiler (#738) ligger på samma adress som de två första och skiljs åt med `?mobil=N`.
// Bara i utvecklingsbygget: i drift finns bara en identitet per webbläsare.
const slot = import.meta.env.DEV && typeof location !== 'undefined' ? new URLSearchParams(location.search).get('mobil') : null
const mobile = 'tomteland:mobile' + (slot ? ':' + slot : '')
const roomPrefix = 'tomteland:room:'
const tvPrefix = 'tomteland:tv:'
const latest = 'tomteland:latest'
const photoPrefix = 'tomteland:photo:'
const joinPrefix = 'tomteland:join:'
// Mobilens senaste rum, så att startsidan kan leda tillbaka dit (#1001).
const lastRoom = 'tomteland:last'

// En privat spelbok behöver en stabil nyckel, men inte själva inbjudningsadressen.
export function roomKey(room: string) {
  return bytesToHex(sha256(utf8ToBytes(room)))
}

export function sessionKey(host: string | null, room?: string) {
  return host ? tvPrefix + host : room ? roomPrefix + roomKey(room) : mobile
}

// Spelarens egen bild sparas på telefonen, en per rum, och skickas till servern igen vid varje anslutning (#683).
export function savedPhoto(room: string) {
  try {
    return localStorage.getItem(photoPrefix + roomKey(room)) ?? undefined
  } catch {
    return undefined
  }
}

export function keepPhoto(room: string, photo: string | null) {
  try {
    if (photo) localStorage.setItem(photoPrefix + roomKey(room), photo)
    else localStorage.removeItem(photoPrefix + roomKey(room))
  } catch { /* Bilden finns då bara så länge fliken är öppen. */ }
}

// Anslutningens steg sparas, en per rum, tills man är inne i lobbyn (#899).
export function savedJoin(room: string): JoinProgress {
  try {
    return JSON.parse(localStorage.getItem(joinPrefix + roomKey(room)) ?? '{}') as JoinProgress
  } catch {
    return {}
  }
}

export function keepJoin(room: string, progress: JoinProgress | null) {
  try {
    if (progress) localStorage.setItem(joinPrefix + roomKey(room), JSON.stringify(progress))
    else localStorage.removeItem(joinPrefix + roomKey(room))
  } catch { /* Stegen finns då bara så länge fliken är öppen. */ }
}

function read(key: string) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as { until: number, token?: string } | null
  } catch {
    return null
  }
}

export function forget(key: string) {
  try {
    localStorage.removeItem(key)
    if (key.startsWith(tvPrefix)) {
      if (localStorage.getItem(latest) === key.slice(tvPrefix.length)) localStorage.removeItem(latest)
    } else if (key.startsWith(roomPrefix)) {
      const room = key.slice(roomPrefix.length)
      const last = JSON.parse(localStorage.getItem(lastRoom) ?? 'null') as { id: string } | null
      if (last && roomKey(last.id) === room) localStorage.removeItem(lastRoom)
      spelbok(localStorage, room).rensa()
      misstankar(localStorage, room).rensa()
      berattarlogg(localStorage, room).rensa()
      localStorage.removeItem(photoPrefix + room)
      localStorage.removeItem(joinPrefix + room)
      if (!Object.keys(localStorage).some(k => k.startsWith(roomPrefix))) localStorage.removeItem(mobile)
    }
  } catch { /* Lagring är frivillig. */ }
}

export function myRoom() {
  const saved = read(lastRoom) as { id?: string, until: number } | null
  return saved?.id && saved.until > Date.now() ? saved.id : undefined
}

export function device(host: string | null) {
  const saved = read(sessionKey(host))
  if (saved && saved.until > Date.now() && saved.token && /^[a-f0-9]{36}$/.test(saved.token)) return saved.token
}

export function remember(host: string | null, token: string, until: number, room?: string) {
  try {
    const key = sessionKey(host)
    const saved = read(key)
    if (!host && room) {
      localStorage.setItem(sessionKey(null, room), JSON.stringify({ until }))
      localStorage.setItem(lastRoom, JSON.stringify({ id: room, until }))
    }
    // Mobilens identitet används även av andra rum i samma webbläsare.
    if (!host && saved?.token === token) until = Math.max(until, saved.until)
    localStorage.setItem(key, JSON.stringify({ token, until }))
    if (host) localStorage.setItem(latest, host)
  } catch { /* Spela vidare i fliken. */ }
}

export function sweep() {
  const expired = new Set<string>()
  try {
    for (const key of Object.keys(localStorage)) {
      const legacy = key.match(/^(tomteland:(?:spelbok|misstankar):)([a-f0-9-]{36})$/i)
      if (legacy) {
        const migrated = legacy[1] + roomKey(legacy[2])
        if (localStorage.getItem(migrated) === null) localStorage.setItem(migrated, localStorage.getItem(key)!)
        localStorage.removeItem(key)
        continue
      }
      if (key !== mobile && !key.startsWith(roomPrefix) && !key.startsWith(tvPrefix)) continue
      if ((read(key)?.until ?? 0) > Date.now()) continue
      expired.add(key)
      forget(key)
    }
    const last = localStorage.getItem(latest)
    if (last && !read(tvPrefix + last)) localStorage.removeItem(latest)
    // Äldre installationer har ingen rumspost. Behåll sådana anteckningar tills identiteten löper ut.
    if (!read(mobile)) {
      for (const key of Object.keys(localStorage)) {
        const room = key.match(/^tomteland:(?:spelbok|misstankar):(.+)$/)?.[1]
        if (room && !read(roomPrefix + room)) forget(roomPrefix + room)
      }
    }
  } catch { /* Lagring är frivillig. */ }
  return expired
}

export function savedSession(key: string) {
  return read(key) ?? undefined
}
