import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import type { ElfProfile } from '@tomteland/shared'
import { createServer } from './server.js'
import { stepName, stepOutfit } from './profiles.js'
import { NISSAR } from './nisseTexter.js'

const clients: Socket[] = []
let server: ReturnType<typeof createServer> | undefined

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server?.io.close()
  server = undefined
})

it('bläddrar mellan lediga figurer åt båda håll och går runt', () => {
  expect(stepOutfit('N01', [], 1)).toBe('N02')
  expect(stepOutfit('N01', ['N02', 'N03'], 1)).toBe('N04')
  expect(stepOutfit('N01', ['N30'], -1)).toBe('N29')
  expect(stepOutfit('N30', [], 1)).toBe('N01')
})

it('bläddrar mellan lediga namn, utan skillnad på stora och små bokstäver', () => {
  expect(stepName('Kaos-Nisse', [], 1)).toBe('Bus-Nisse')
  expect(stepName('Kaos-Nisse', ['bus-nisse'], 1)).toBe('Pyjamas-Nisse')
  expect(stepName('Kaos-Nisse', [], -1)).toBe('Snurr-Nisse')
  // Ett eget namn står inte i listan: då börjar man från början eller slutet.
  expect(stepName('Pelle', [], 1)).toBe('Kaos-Nisse')
  expect(stepName('Pelle', [], -1)).toBe('Snurr-Nisse')
})

it('en mobil i lobbyn bläddrar figur, och namnet följer med, eller var för sig i Bara minispel', async () => {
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
  const tv = connect()
  const [id] = await once(tv.emit('create'), 'room')
  const phone = connect()
  let near: string[] = []
  phone.on('near', ids => { near = ids })
  // Grannarna kommer strax efter rostern.
  const step = async (...args: unknown[]) => {
    const got = once(phone, 'near')
    const [[mine]] = await once(phone.emit('browse', ...args), 'roster') as [ElfProfile[]]
    await got
    return mine
  }
  let tvNear = false
  tv.on('near', () => { tvNear = true })
  const first = once(phone, 'near')
  const [[before]] = await once(phone.emit('join', id).emit('level', 'adult'), 'roster') as [ElfProfile[]]
  await first
  await expect.poll(() => near.length).toBe(2)
  const [, ahead] = near

  const next = await step('figure', 1)
  expect(next.id).toBe(ahead)
  // Beslut 2026-12-28: namnet följer kroppen.
  expect(next.name).toBe(NISSAR[next.id]!.namn)
  expect(near[0]).toBe(before.id)

  // Eget nissenamn går bara i Bara minispel: starta läget och gå tillbaka till lobbyn.
  const other = connect()
  await once(other.emit('join', id).emit('level', 'adult'), 'roster')
  // Vänta tills mobilen har fått varje läge, så att gamla meddelanden inte förväxlas med nästa svar.
  let phase = ''
  phone.on('game', game => { phase = game.phase })
  tv.emit('start', undefined, 'mini')
  await expect.poll(() => phase).toBe('round-2')
  tv.emit('host', 'restart')
  await expect.poll(() => phase).toBe('lobby')
  const named = await step('name', 1)
  expect(named.name).not.toBe(next.name)
  expect(named.id).toBe(next.id)
  expect((await step('name', 1)).name).not.toBe(named.name)
  expect((await step('name', -1)).name).toBe(named.name)
  // Grannarna är bara spelarens egen sak.
  expect(tvNear).toBe(false)
})
