import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import { io, type Socket } from 'socket.io-client'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { createServer } from './server.js'

let server: ReturnType<typeof createServer>
let url: string
const clients: Socket[] = []

beforeEach(async () => {
  server = createServer()
  server.http.listen(0, '127.0.0.1')
  await once(server.http, 'listening')
  url = 'http://127.0.0.1:' + (server.http.address() as AddressInfo).port
})

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
})

function client() {
  const socket = io(url, { forceNew: true, reconnection: false })
  clients.push(socket)
  return socket
}

function next<T = unknown>(socket: Socket, event: string) {
  return new Promise<T>(resolve => socket.once(event, resolve))
}

async function create(tv: Socket) {
  const room = next<string>(tv, 'room')
  const ready = next(tv, 'state')
  tv.emit('create')
  await ready
  return room
}

it('synkar enbart TV:ns signal inom rummet och skiljer privata uppgifter åt', async () => {
  const tv = client()
  const other = client()
  const a = client()
  const b = client()
  const room = await create(tv)
  await create(other)
  const leaked = [] as string[]
  for (const socket of [tv, other, a]) socket.on('private', value => leaked.push(value))
  const first = next<string>(a, 'private')
  const one = next(tv, 'state')
  a.emit('join', room)
  await one
  const secret = await first
  const second = next<string>(b, 'private')
  const joined = next(tv, 'state')
  const synced = next(b, 'state')
  b.emit('join', room)
  await synced
  expect(await second).not.toEqual(secret)
  expect(await joined).toEqual({ players: 2, rings: 0 })
  const rejected = next(a, 'rejected')
  a.emit('ring')
  a.emit('join', room)
  await rejected
  const states = [tv, a, b].map(socket => next(socket, 'state'))
  tv.emit('ring')
  for (const state of states) expect(await state).toEqual({ players: 2, rings: 1 })
  const independent = next(other, 'state')
  other.emit('ring')
  expect(await independent).toEqual({ players: 0, rings: 1 })
  expect(leaked).toEqual([secret])
  const left = next(tv, 'state')
  b.close()
  expect(await left).toEqual({ players: 1, rings: 1 })
})

it('avvisar okända, fulla och avslutade rum', async () => {
  const tv = client()
  const room = await create(tv)
  const outsider = client()
  const invalid = next(outsider, 'rejected')
  outsider.emit('join', {})
  await invalid
  const mobiles = Array.from({ length: 4 }, client)
  for (const mobile of mobiles) {
    const joined = next(mobile, 'private')
    mobile.emit('join', room)
    await joined
  }
  const full = next(outsider, 'rejected')
  outsider.emit('join', room)
  await full
  const closed = mobiles.map(mobile => next(mobile, 'rejected'))
  tv.close()
  await Promise.all(closed)
  const gone = next(outsider, 'rejected')
  outsider.emit('join', room)
  await gone
})
