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
  a.emit('join', room).emit('level', 'adult')
  await one
  const secret = await first
  const second = next<string>(b, 'private')
  const joined = next(tv, 'state')
  const synced = next(b, 'state')
  b.emit('join', room).emit('level', 'adult')
  await synced
  expect(await second).not.toEqual(secret)
  expect(await joined).toEqual({ players: 2, rings: 0 })
  const rejected = next(a, 'rejected')
  a.emit('ring')
  a.emit('join', room).emit('level', 'adult')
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
  outsider.emit('join', {}).emit('level', 'adult')
  await invalid
  const mobiles = Array.from({ length: 30 }, client)
  for (const mobile of mobiles) {
    const joined = next(mobile, 'private')
    mobile.emit('join', room).emit('level', 'adult')
    await joined
  }
  const full = next(outsider, 'rejected')
  outsider.emit('join', room).emit('level', 'adult')
  await full
  const closed = mobiles.map(mobile => next(mobile, 'rejected'))
  tv.close()
  await Promise.all(closed)
  const gone = next(outsider, 'rejected')
  outsider.emit('join', room).emit('level', 'adult')
  await gone
})

// Publikt Socket.IO-flöde för #26. Två samtidiga TV-apparater ska visa olika spelnummer.
it('delar ut olika spelnummer till samtidiga rum', async () => {
  const tvs = [client(), client()]
  const codes: string[] = []
  for (const tv of tvs) tv.on('code', value => codes.push(value))
  await Promise.all(tvs.map(create))
  expect(codes).toHaveLength(2)
  for (const code of codes) expect(code).toMatch(/^[A-Z0-9]{6,}$/)
  expect(codes[0]).not.toBe(codes[1])
})

it('spelnummer och länk leder till samma rum, även vid återanslutning efter start', async () => {
  const tv = client()
  const other = client()
  const code = next<string>(tv, 'code')
  const [id] = await Promise.all([create(tv), create(other)])
  const phone = client()
  phone.auth = { token: 'a'.repeat(36) }
  const number = await code
  const secret = next(phone, 'private')
  const first = next(tv, 'state')
  phone.emit('joinCode', number).emit('level', 'adult')
  const original = await secret
  await first
  const second = client()
  const both = next(tv, 'state')
  second.emit('join', id).emit('level', 'adult')
  expect(await both).toMatchObject({ players: 2 })
  const started = next(tv, 'game')
  tv.emit('start')
  expect(await started).toMatchObject({ phase: 'intro', tone: 'family' })
  const stranger = client()
  stranger.auth = { token: 'c'.repeat(36) }
  // #1317 (beslut 2026-12-30): en ny kommer in också efter start, med en egen hemlighet.
  const arrived = next(stranger, 'private')
  stranger.emit('joinCode', number)
  expect(await arrived).not.toBe(original)
  phone.close()
  const back = client()
  back.auth = phone.auth
  back.emit('joinCode', number)
  expect(await next(back, 'private')).toBe(original)
})

it('spärrar spelnummer efter fem fel i en minut även efter ny anslutning', async () => {
  await server.io.close()
  let time = Date.now()
  server = createServer(':memory:', () => time)
  server.http.listen(0, '127.0.0.1')
  await once(server.http, 'listening')
  url = 'http://127.0.0.1:' + (server.http.address() as AddressInfo).port
  const tv = client()
  const code = next<string>(tv, 'code')
  await create(tv)
  const phone = client()
  phone.auth = { token: 'b'.repeat(36) }
  for (const wrong of ['', '12', 'AAAAAAAAAA', '!', 'xyz']) {
    phone.emit('joinCode', wrong)
    expect(await next(phone, 'rejected')).toBeUndefined()
  }
  phone.close()
  const back = client()
  back.auth = phone.auth
  time += 59999
  const result = Promise.race([next(back, 'rejected'), next(back, 'private')])
  back.emit('joinCode', await code)
  expect(await result).toBeUndefined()
  time++
  back.emit('joinCode', await code)
  expect(await next(back, 'private')).toBeTruthy()
})
