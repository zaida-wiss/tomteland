import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io } from 'socket.io-client'
import { expect, it } from 'vitest'
import { createServer } from './server.js'

it('återanslutning ersätter en gammal mobilanslutning även när alla fyra platser är upptagna', async () => {
  const server = createServer()
  server.http.listen(0, '127.0.0.1')
  await once(server.http, 'listening')
  const url = 'http://127.0.0.1:' + (server.http.address() as AddressInfo).port
  const token = randomUUID()
  const clients = [randomUUID(), token, randomUUID(), randomUUID(), randomUUID(), token]
    .map(token => io(url, {auth: {token}, reconnection: false}))
  const [tv, first, b, c, d, resumed] = clients
  function join(client: typeof first, id: string) {
    return new Promise<string>(resolve => {
      client.once('private', resolve)
      client.once('rejected', () => resolve('avvisad'))
      client.emit('join', id).emit('level', 'adult')
    })
  }
  try {
    const id = await new Promise<string>(resolve => tv.once('room', resolve).emit('create'))
    const secret = await join(first, id)
    expect(secret).not.toBe('avvisad')
    for (const phone of [b, c, d]) expect(await join(phone, id)).not.toBe('avvisad')
    const disconnected = new Promise<void>(resolve => first.once('disconnect', () => resolve()))
    const state = new Promise(resolve => resumed.once('state', resolve))
    expect(await join(resumed, id)).toBe(secret)
    await disconnected
    expect(await state).toEqual({ players: 4, rings: 0 })
  } finally {
    for (const client of clients) client.close()
    await server.io.close()
  }
})

it('återvändande TV tar över rummet från en gammal anslutning utan att förlora framsteg', async () => {
  const server = createServer()
  server.http.listen(0, '127.0.0.1')
  await once(server.http, 'listening')
  const url = 'http://127.0.0.1:' + (server.http.address() as AddressInfo).port
  const token = randomUUID()
  const tv = io(url, { auth: {token}, reconnection: false })
  const resumed = io(url, { auth: {token}, reconnection: false })
  try {
    const ready = new Promise(resolve => tv.once('state', resolve))
    const id = await new Promise(resolve => tv.once('room', resolve).emit('create'))
    await ready
    await new Promise(resolve => tv.once('state', resolve).emit('ring'))
    const disconnected = new Promise<void>(resolve => tv.once('disconnect', () => resolve()))
    const state = new Promise(resolve => resumed.once('state', resolve))
    const result = await new Promise(resolve => {
      resumed.once('rejected', () => resolve('avvisad'))
      resumed.once('room', resolve).emit('create')
    })
    expect(result).toBe(id)
    await disconnected
    expect(await state).toEqual({ players: 0, rings: 1 })
  } finally {
    tv.close()
    resumed.close()
    await server.io.close()
  }
})
