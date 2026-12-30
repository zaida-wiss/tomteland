import { once as nodeOnce } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import type { GameView } from '@tomteland/shared'
import { WAIT_TIME } from './engine.js'
import { createServer } from './server.js'
import { localStore, type Store } from './store.js'

// Testgräns (#212): servern med styrd klocka, TV och tre mobiler över Socket.IO, och en omstart mot samma databas.
const clients: Socket[] = []
const dir = mkdtempSync(join(tmpdir(), 'tomteland-tips-'))
let server: ReturnType<typeof createServer>
let store: Store
let now = 1_000_000

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
  rmSync(dir, { recursive: true, force: true })
})

async function boot() {
  store = localStore(join(dir, 'spel.sqlite'))
  server = createServer(store, () => now)
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
}

type Phone = { socket: Socket, token: string, views: GameView[] }
function connect(token: string = randomUUID()): Phone {
  const { port } = server.http.address() as AddressInfo
  const socket = io('http://127.0.0.1:' + port, { auth: { token }, reconnection: false })
  const phone = { socket, token, views: [] as GameView[] }
  socket.on('game', (game: GameView) => { phone.views.push(game) })
  clients.push(socket)
  return phone
}
const last = (phone: Phone) => phone.views.at(-1)
const until = (check: () => boolean) => expect.poll(check, { timeout: 3000 }).toBe(true)
// Längre än serverns klocktick, så att ett samtal hade hunnit fram.
const settle = () => new Promise(resolve => setTimeout(resolve, 600))

it('bara mottagarens mobil ringer, en gång per plats, även efter återanslutning och omstart', async () => {
  await boot()
  let tv = connect()
  const [id] = await new Promise<string[]>(resolve => tv.socket.once('room', (...args) => resolve(args)).emit('create'))
  let phones = [connect(), connect(), connect()]
  const join = (phone: Phone) => new Promise(resolve => phone.socket.once('private', resolve).emit('join', id).emit('level', 'adult'))
  for (const phone of phones) await join(phone)
  tv.socket.emit('start')
  await until(() => last(tv)?.phase === 'intro')
  tv.socket.emit('host', 'introdone')
  await until(() => !!last(tv)?.wyr)
  tv.socket.emit('host', 'skip')
  await until(() => last(tv)?.summary === 'scores')
  tv.socket.emit('host', 'skip')
  await until(() => !!last(tv)?.news)
  tv.socket.emit('host', 'skip')
  // Auktionen (#1219) hoppas också över.
  await until(() => !!last(tv)?.auction)
  tv.socket.emit('host', 'skip')
  await until(() => phones.every(phone => !!last(phone)?.preparation))
  for (const phone of phones) phone.socket.emit('ready', 'round-2')
  await until(() => last(tv)?.minigame?.finished === false)
  tv.socket.emit('host', 'skip')
  await until(() => last(tv)?.summary === 'outcome')
  tv.socket.emit('host', 'skip')
  await until(() => last(tv)?.summary === 'scores')
  tv.socket.emit('host', 'skip')
  await until(() => phones.every(phone => !!last(phone)?.wait?.after))
  const opened = now

  // Tiderna är lottade och sparade på servern innan någon mobil har ringt.
  const { game } = (await store.find({ _id: id }, new Date(now)))!
  expect(game!.tips).toHaveLength(3)
  const order = game!.tips!.map(tip => ({ seat: game!.players.indexOf(tip.player), at: opened + WAIT_TIME - tip.rings })).sort((a, b) => a.at - b.at)
  const [one, two, three] = order.map(tip => phones[tip.seat])

  if (order[0].at > now) {
    now = order[0].at - 1
    await settle()
    for (const phone of phones) expect(last(phone)?.tip).toBeUndefined()
  }
  const tvViews = tv.views.length
  now = order[0].at
  await until(() => !!last(one)?.tip)
  expect([two, three].some(phone => phone.views.some(view => view.tip))).toBe(false)
  // De andra får inte ens en uppdatering som kunde avslöja att det ringer.
  await settle()
  expect(tv.views.length).toBe(tvViews)
  const call = last(one)!.tip!

  // Återanslutning: samma obesvarade samtal.
  one.socket.close()
  const back = connect(one.token)
  await join(back)
  await until(() => !!last(back)?.tip)
  expect(last(back)!.tip).toEqual(call)
  let rejected = false
  back.socket.on('rejected', () => { rejected = true })
  back.socket.emit('tipheard', call.id)
  back.socket.emit('tipheard', call.id)
  await until(() => !last(back)!.tip)

  // Omstart: den besvarade får inget nytt, de andras tider står kvar.
  const tokens = { tv: tv.token, one: back.token, two: two.token, three: three.token }
  const seen = [tv, two, three].flatMap(client => client.views)
  expect(rejected).toBe(false)
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
  await boot()
  tv = connect(tokens.tv)
  await new Promise(resolve => tv.socket.once('room', resolve).emit('create'))
  phones = [connect(tokens.one), connect(tokens.two), connect(tokens.three)]
  for (const phone of phones) await join(phone)
  await until(() => phones.every(phone => !!last(phone)?.phase))
  if (last(tv)?.paused) tv.socket.emit('host', 'resume')
  await until(() => !last(tv)?.paused)
  // Stugans sista millisekund: alla tider har passerat, men samtal ringer bara i stugan (#1117).
  now = opened + WAIT_TIME - 1
  await until(() => !!last(phones[1])?.tip && !!last(phones[2])?.tip)
  await settle()
  expect(phones[0].views.some(view => view.tip)).toBe(false)
  for (const view of [...seen, ...tv.views].filter(view => !view.me)) expect(view.tip).toBeUndefined()
  const saved = (await store.find({ _id: id }, new Date(now)))!.game!
  expect(saved.tips).toHaveLength(3)
  expect(saved.coins ?? {}).toEqual(game!.coins ?? {})
}, 20000)
