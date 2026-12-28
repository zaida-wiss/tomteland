import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import type { ElfProfile } from '@tomteland/shared'
import { createServer } from './server.js'
import { nextOutfit } from './profiles.js'
import { NISSAR } from './nisseTexter.js'

const clients: Socket[] = []
let server: ReturnType<typeof createServer> | undefined

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server?.io.close()
  server = undefined
})

// Varje nisse N01–N30 har en egen bild.
const picture = (id: string) => Number(id.slice(1)) - 1

it('ger en annan bild än den man har och än de andras', () => {
  for (let i = 0; i < 200; i++) {
    const next = nextOutfit(['N01', 'N22'])
    expect([0, 21]).not.toContain(picture(next))
  }
})

it('N21–N30 är egna bilder och kan väljas även när N01–N10 är upptagna', () => {
  const taken = Array.from({ length: 10 }, (_, i) => 'N' + String(i + 1).padStart(2, '0'))
  const seen = new Set<string>()
  for (let i = 0; i < 400; i++) seen.add(nextOutfit(taken))
  expect([...seen].every(id => Number(id.slice(1)) > 10)).toBe(true)
  expect(seen.has('N21')).toBe(true)
})

it('tärningen byter figur för en mobil i lobbyn', async () => {
  server = createServer(':memory:')
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const { port } = server.http.address() as AddressInfo
  const connect = () => {
    const socket = io('http://127.0.0.1:' + port, { auth: { token: randomUUID() }, reconnection: false })
    clients.push(socket)
    return socket
  }
  const once = (socket: Socket, event: string) => new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
  const [id] = await once(connect().emit('create'), 'room')
  const phone = connect()
  const [[before]] = await once(phone.emit('join', id).emit('level', 'adult'), 'roster') as [ElfProfile[]]
  const [[after]] = await once(phone.emit('outfit'), 'roster') as [ElfProfile[]]
  expect(picture(after.id)).not.toBe(picture(before.id))
  // Beslut 2026-12-28: namnet följer kroppen.
  expect(after.name).toBe(NISSAR[after.id]!.namn)
})
