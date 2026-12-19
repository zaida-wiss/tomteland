import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import { createServer } from './server.js'

const clients: Socket[] = []
let server: ReturnType<typeof createServer>
let directory: string
let now = Date.now()

async function start() {
  directory ??= mkdtempSync(join(tmpdir(), 'tomteland-'))
  server = createServer(join(directory, 'sessions.sqlite'), () => now)
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
}

function connect(token: string) {
  const { port } = server.http.address() as AddressInfo
  const socket = io('http://127.0.0.1:' + port, { auth: { token }, reconnection: false })
  clients.push(socket)
  return socket
}

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
  rmSync(directory, { recursive: true })
})

it('TV får samma rum och klockslag efter serveromstart', async () => {
  await start()
  const token = randomUUID()
  const tv = connect(token)
  tv.emit('create')
  const [id] = await once(tv, 'room')
  tv.emit('ring')
  await once(tv, 'state')
  await server.io.close()
  await start()
  const resumed = connect(token)
  const state = once(resumed, 'state')
  resumed.emit('create')
  expect(await once(resumed, 'room')).toEqual([id])
  expect(await state).toEqual([{players: 0, rings: 1}])
})

it('mobilens privata kod överlever omstart och delas inte med en annan mobil', async () => {
  await start()
  const owner = randomUUID()
  const player = randomUUID()
  const [id] = await once(connect(owner).emit('create'), 'room')
  const [secret] = await once(connect(player).emit('join', id), 'private')
  await server.io.close()
  await start()
  await once(connect(owner).emit('create'), 'room')
  expect(await once(connect(player).emit('join', id), 'private')).toEqual([secret])
  expect(await once(connect(randomUUID()).emit('join', id), 'private')).not.toEqual([secret])
})

it('72 timmar räknas från klocksignalen, inte från återanslutning', async () => {
  await start()
  const owner = randomUUID()
  const hour = 3600000
  const tv = connect(owner)
  const ready = once(tv, 'state')
  const [id] = await once(tv.emit('create'), 'room')
  await ready
  now += 2 * hour
  await once(tv.emit('ring'), 'state')
  await server.io.close()
  now += 71 * hour
  await start()
  expect(await once(connect(owner).emit('create'), 'room')).toEqual([id])
  await server.io.close()
  now += hour
  await start()
  expect(await once(connect(owner).emit('create'), 'room')).not.toEqual([id])
})

function once(socket: Socket, event: string) {
  return new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
}

it('behåller spelnummer och återstående spärrtid över serveromstart', async () => {
  await start()
  const owner = randomUUID()
  const player = randomUUID()
  const [code] = await once(connect(owner).emit('create'), 'code')
  const phone = connect(player)
  for (let i = 0; i < 5; i++) await once(phone.emit('joinCode', '?'), 'rejected')
  await server.io.close()
  await start()
  expect(await once(connect(owner).emit('create'), 'code')).toEqual([code])
  const back = connect(player)
  const result = Promise.race([once(back, 'rejected'), once(back, 'private')])
  back.emit('joinCode', code)
  expect(await result).toEqual([])
  now += 60000
  expect(await once(back.emit('joinCode', code), 'private')).toHaveLength(1)
})
