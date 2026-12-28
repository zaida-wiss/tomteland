import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, describe, expect, it } from 'vitest'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { createServer } from './server.js'
import { NISSAR } from './nisseTexter.js'
import { assignProfiles, roundProfiles } from './profiles.js'
import type { Session } from './store.js'

// Beslut 2026-12-28: namnet följer kroppen. Eget namn går bara när man spelar Bara minispel.
const clients: Socket[] = []
let server: ReturnType<typeof createServer> | undefined

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server?.io.close()
  server = undefined
})

async function room() {
  server = createServer(':memory:')
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const { port } = server.http.address() as AddressInfo
  const connect = () => {
    const socket = io('http://127.0.0.1:' + port, { auth: { token: randomUUID() }, reconnection: false })
    clients.push(socket)
    const seen: { roster: ElfProfile[], game?: GameView } = { roster: [] }
    socket.on('roster', roster => { seen.roster = roster })
    socket.on('game', game => { seen.game = game })
    return { socket, seen }
  }
  const tv = connect()
  const [id] = await new Promise<string[]>(resolve => tv.socket.emit('create').once('room', room => resolve([room])))
  const join = async () => {
    const phone = connect()
    phone.socket.emit('join', id).emit('level', 'adult')
    await expect.poll(() => phone.seen.roster.length).toBe(1)
    return phone
  }
  const phones = [await join(), await join()]
  return { tv, phones }
}

const mine = (phone: { seen: { roster: ElfProfile[] } }) => phone.seen.roster[0]!
const rename = (socket: Socket, name: string) => new Promise<boolean>(resolve => socket.emit('nickname', name, resolve))
const own = (profile: { id: string, name: string }) => expect(profile.name).toBe(NISSAR[profile.id]!.namn)

describe('namnet följer kroppen', () => {
  it('ger spelare och bybor kroppens namn', () => {
    const members = Object.fromEntries(['a', 'b', 'c'].map(m => [m, 'hash']))
    const session: Session = { _id: 's', owner: 'o', rings: 0, version: 1, expires: new Date(), members }
    session.profiles = assignProfiles(session)
    Object.values(session.profiles).forEach(profile => own({ id: profile.id, name: profile.name }))
    roundProfiles(session).forEach(own)
  })

  it('byter namn med kroppen i lobbyn, och det går inte att byta namn själv', async () => {
    const { tv, phones } = await room()
    const phone = phones[0]!
    own(mine(phone))
    const first = mine(phone).id
    phone.socket.emit('browse', 'figure', 1)
    await expect.poll(() => mine(phone).id).not.toBe(first)
    own(mine(phone))
    const second = mine(phone).id
    phone.socket.emit('outfit')
    await expect.poll(() => mine(phone).id).not.toBe(second)
    own(mine(phone))
    const before = mine(phone).name
    expect(await rename(phone.socket, 'Pelle')).toBe(false)
    expect(await rename(phone.socket, '')).toBe(false)
    phone.socket.emit('browse', 'name', 1)
    tv.socket.emit('start')
    await expect.poll(() => tv.seen.game?.phase).toBe('intro')
    expect(mine(phone).name).toBe(before)
    // Efter start går varken kropp eller namn att byta.
    const id = mine(phone).id
    phone.socket.emit('outfit').emit('browse', 'figure', 1)
    expect(await new Promise(resolve => setTimeout(() => resolve(mine(phone).id), 200))).toBe(id)
  })

  it('låter spelaren byta namn i Bara minispel, men kroppen ligger fast', async () => {
    const { tv, phones } = await room()
    const [phone, other] = phones
    tv.socket.emit('start', undefined, 'mini')
    await expect.poll(() => tv.seen.game?.menu?.length).toBeGreaterThan(0)
    const id = mine(phone!).id
    expect(await rename(phone!.socket, 'Pelle')).toBe(true)
    await expect.poll(() => tv.seen.game?.names).toContain('Pelle')
    expect(await rename(other!.socket, 'pelle')).toBe(false)
    // En annan nisses namn är upptaget även om ingen har den kroppen.
    const free = Object.entries(NISSAR).find(([key]) => key !== mine(phone!).id && key !== mine(other!).id)![1].namn
    expect(await rename(other!.socket, free)).toBe(false)
    phone!.socket.emit('outfit')
    expect(await rename(phone!.socket, '')).toBe(true)
    await expect.poll(() => mine(phone!).name).toMatch(/-Nisse$/)
    expect(mine(phone!).id).toBe(id)
  })

  it('behåller det egna namnet i lobbyn efter Börja om i Bara minispel, också vid kroppsbyte', async () => {
    const { tv, phones } = await room()
    const phone = phones[0]!
    tv.socket.emit('start', undefined, 'mini')
    await expect.poll(() => tv.seen.game?.menu?.length).toBeGreaterThan(0)
    expect(await rename(phone.socket, 'Pelle')).toBe(true)
    tv.socket.emit('host', 'restart')
    await expect.poll(() => tv.seen.game?.phase).toBe('lobby')
    const id = mine(phone).id
    phone.socket.emit('browse', 'figure', 1)
    await expect.poll(() => mine(phone).id).not.toBe(id)
    expect(mine(phone).name).toBe('Pelle')
  })
})
