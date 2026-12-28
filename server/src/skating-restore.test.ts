import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import type { AddressInfo } from 'node:net'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import type { GameView } from '@tomteland/shared'
import { createServer } from './server.js'
import { localStore } from './store.js'

// #1092: ett spel som sparades före spåren (#1077) får inte krascha den nya servern.
let server: ReturnType<typeof createServer> | undefined
let directory: string | undefined
const clients: Socket[] = []

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server?.io.close()
  server = undefined
  if (directory) rmSync(directory, { recursive: true })
  directory = undefined
})

it('en sparad skridskoåkning i gammalt format avslutas i stället för att krascha servern', async () => {
  directory = mkdtempSync(join(tmpdir(), 'tomteland-skate-'))
  const path = join(directory, 'sessions.sqlite')
  const token = randomUUID()
  const connect = async () => {
    server!.http.listen(0, '127.0.0.1')
    await once(server!.http, 'listening')
    const { port } = server!.http.address() as AddressInfo
    const tv = io('http://127.0.0.1:' + port, { auth: { token }, reconnection: false })
    clients.push(tv)
    return tv
  }
  server = createServer(path)
  let tv = await connect()
  const id = await new Promise<string>(resolve => tv.emit('create').once('room', resolve))
  tv.close()
  await server.io.close()

  const store = localStore(path)
  const session = (await store.find({ _id: id }, new Date()))!
  const old = {
    round: 1, heats: [['a', 'b']], start: Date.now() - 20000, running: true,
    track: [6, 12, 18, 24].map(at => ({ at, kind: 'log' })),
    skaters: { a: { pos: 3, passed: 0 }, b: { pos: 0, passed: 0 } }, totals: {}, arrived: []
  }
  await store.save({ ...session, version: session.version + 1, game: { phase: 'lobby', players: ['a', 'b'], left: [], done: [], starters: [], coins: {}, mode: 'mini', skating: old } as never })
  store.close()

  server = createServer(path)
  tv = await connect()
  const game = await new Promise<GameView>(resolve => { tv.once('game', resolve); tv.emit('create') })
  expect(game.skating?.stage).toBe('done')
})
