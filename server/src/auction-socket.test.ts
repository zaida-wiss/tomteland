import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import type { GameView } from '@tomteland/shared'
import { AUCTION_ITEMS, ITEMS, SOLD_ITEMS } from './auction.js'
import { createServer } from './server.js'

// #1219: auktionen hålls även utan utvecklingsläget, med det som går att använda till salu (#362, #497). Testgräns: servern över socket.
const clients: Socket[] = []
let server: ReturnType<typeof createServer>

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
})

const once = (socket: Socket, event: string) => new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))

/** Spelar förbi Would you rather och larmet fram till den första auktionen, och ger TV:ns vy där. */
async function firstAuction(devTools: boolean) {
  server = createServer(':memory:', Date.now, { devTools })
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const { port } = server.http.address() as AddressInfo
  const connect = () => {
    const socket = io('http://127.0.0.1:' + port, { auth: { token: randomUUID() }, reconnection: false })
    clients.push(socket)
    return socket
  }
  const tv = connect()
  const [id] = await once(tv.emit('create'), 'room')
  for (const phone of [connect(), connect()]) await once(phone.emit('join', id).emit('level', 'adult'), 'roster')
  return new Promise<GameView>(resolve => {
    tv.on('game', (game: GameView) => {
      if (game.auction) resolve(game)
      else if (game.phase === 'intro' && !game.wyr) tv.emit('host', 'introdone')
      else if (game.wyr || game.summary || game.news) tv.emit('host', 'skip')
    })
    tv.emit('start')
  })
}

it('säljer bara det som går att använda i spelet, och berättaren säger bara det', async () => {
  const game = await firstAuction(false)
  expect(game.auction!.items).toEqual(SOLD_ITEMS)
  expect(game.narration!.split('+')[0]).toMatch(/^berattare-auktion/)
  for (const kind of AUCTION_ITEMS) {
    if (SOLD_ITEMS.includes(kind)) expect(game.narrationText, kind).toContain(ITEMS[kind].name)
    else expect(game.narrationText, kind).not.toContain(ITEMS[kind].name)
  }
})

it('säljer alla fem i utvecklingsläget', async () => {
  const game = await firstAuction(true)
  expect(game.auction!.items).toHaveLength(5)
  expect(game.narration).toBe('berattare-auktion')
})
