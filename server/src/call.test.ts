import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import type { GameView } from '@tomteland/shared'
import { newGame, play, view, type Game } from './engine.js'
import { createServer } from './server.js'
import { callManuscript } from './callClips.js'
import { clueManuscript } from './clues.js'

// Testgräns (#217): spelmotorns play() och view(), samt servern med TV och två mobiler över Socket.IO.
const players = ['a', 'b', 'c']
const at = (now: number) => ({ now, online: players })

// Fönstret efter första minispelet i runda 2, med pengar till a och b.
function detective(coins: Record<string, number> = { a: 70, b: 49 }): Game {
  let game = play(newGame(), { type: 'start', players })!
  game = play(game, { type: 'host', action: 'introdone' }, at(1000))!
  // Förbi resultatlistan (#760) och skärmen med vad som har hänt (#946).
  game = play(game, { type: 'host', action: 'skip' }, at(1000))!
  game = play(game, { type: 'host', action: 'skip' }, at(1000))!
  game = play(game, { type: 'host', action: 'skip' }, at(1000))!
  for (const player of players) game = play(game, { type: 'ready', phase: game.phase, player }, at(1000))!
  // Minispelet, utfallet och resultatlistan (#760). Därefter öppnar fönstret efter minispelet.
  for (let step = 0; step < 3; step++) game = play(game, { type: 'host', action: 'skip' }, at(1000))!
  return { ...game, coins }
}
const buy = (game: Game, player = 'a', villager = 'N05') => play(game, { type: 'call', player, villager }, at(2000))

it('visar priset för den egna spelaren i fönstret, aldrig på TV:n', () => {
  const game = detective()
  expect(view(game, 'a', 2000).call).toEqual({ price: 50, coins: 70, open: true })
  expect(view(game, undefined, 2000).call).toBeUndefined()
  expect(view(play(newGame(), { type: 'start', players })!, 'a').call).toBeUndefined()
})

it('debiterar 50 en gång: dubbeltryck och ett andra köp på samma plats går inte', () => {
  const bought = buy(detective({ a: 120 }))!
  expect(bought.coins?.a).toBe(70)
  expect(buy(bought)).toBeUndefined()
  expect(buy(bought, 'a', 'N06')).toBeUndefined()
  expect(view(bought, 'a', 2000).call).toMatchObject({ open: false, active: { villager: 'N05', clue: expect.any(String) } })
})

// Ägaren 2026-12-30 (#1325): man kan köpa fler än ett samtal, och varje samtal ger en ny ledtråd.
it('när man har lagt på går det att köpa ett samtal till, med en ny ledtråd', () => {
  const first = buy(detective({ a: 160 }))!
  const clue = view(first, 'a', 2000).call!.active!.clue
  const hungUp = play(first, { type: 'hangup', player: 'a' }, at(3000))!
  expect(view(hungUp, 'a', 3000).call).toEqual({ price: 50, coins: 110, open: true, mission: false })
  const second = buy(hungUp, 'a', 'N05')!
  expect(second.coins?.a).toBe(60)
  expect(view(second, 'a', 2000).call!.active!.clue).not.toBe(clue)
  const third = buy(play(second, { type: 'hangup', player: 'a' }, at(3000))!, 'a', 'N06')!
  expect(third.coins?.a).toBe(10)
  expect(new Set(third.bought!.a).size).toBe(3)
  // Utan råd går det inte.
  expect(buy(play(third, { type: 'hangup', player: 'a' }, at(3000))!)).toBeUndefined()
  // Uppdrag är oförändrat: högst ett köp på platsen, och inget efter ett samtal.
  expect(play(hungUp, { type: 'buymission', player: 'a' }, at(3000))).toBeUndefined()
})

// #1224: även nissarnas samtal hörs. Servern säger vilka klipp som läser hälsningen och ledtråden.
it('det köpta samtalet har ett klipp för hälsningen och ett för ledtråden', () => {
  const active = view(buy(detective())!, 'a', 2000).call!.active!
  const manuscript = callManuscript()
  expect(active.hello).toBe('samtal-hej-N05')
  expect(manuscript[active.hello]).toMatch(/^Hej, det är .+\.$/)
  const sentences = clueManuscript()
  expect(active.clip.split('+').map(clip => sentences[clip]).join(' ')).toBe(active.clue)
  // 30 hälsningar och de sex allergierna (#1148).
  expect(Object.keys(manuscript)).toHaveLength(36)
})

it('bara köparen får samtalet', () => {
  const bought = buy(detective())!
  expect(view(bought, 'b', 2000).call?.active).toBeUndefined()
  expect(view(bought, undefined, 2000).call).toBeUndefined()
})

it('stoppar köp med för lågt saldo, utanför fönstret och under paus', () => {
  expect(buy(detective(), 'b')).toBeUndefined()
  expect(buy(detective(), 'c')).toBeUndefined()
  expect(buy(play(detective(), { type: 'pause', player: 'b' }, at(1500))!)).toBeUndefined()
  const noWindow = { ...detective(), wait: undefined }
  expect(buy(noWindow)).toBeUndefined()
})

// Ägaren 2026-12-28 (#1117): samtal ringer bara i detektivstugan.
it('ett samtal som inte är klart när fönstret tar slut väntar till nästa stuga', () => {
  const closed = { ...buy(detective())!, wait: undefined }
  expect(view(closed, 'a', 2000).call).toMatchObject({ queued: true, open: false })
  expect(view(closed, 'a', 2000).call?.active).toBeUndefined()
  const again = { ...closed, wait: { after: true, deadline: 9000 } }
  expect(view(again, 'a', 3000).call?.active?.villager).toBe('N05')
})

const clients: Socket[] = []
let server: ReturnType<typeof createServer> | undefined
afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server?.io.close()
})

const once = (socket: Socket, event: string) => new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
const seen = (socket: Socket, check: (game: GameView) => boolean) => new Promise<GameView>(resolve => {
  const listen = (game: GameView) => { if (check(game)) { socket.off('game', listen); resolve(game) } }
  socket.on('game', listen)
})
function connect() {
  const { port } = server!.http.address() as AddressInfo
  const socket = io('http://127.0.0.1:' + port, { auth: { token: randomUUID() }, reconnection: false })
  clients.push(socket)
  return socket
}

it('servern skickar 30 bybor, godtar bara en av dem och kastar ingen ur vid dubbeltryck', async () => {
  server = createServer(':memory:', () => 1_000_000, { devTools: true })
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const tv = connect()
  const [id] = await once(tv.emit('create'), 'room')
  const first = connect()
  const second = connect()
  for (const phone of [first, second]) await once(phone.emit('join', id).emit('level', 'adult'), 'roster')
  let rejected = false
  first.on('rejected', () => { rejected = true })

  const offered = seen(first, game => !!game.call?.open)
  tv.emit('devJump', 'call')
  const { call } = await offered
  expect(call?.villagers).toHaveLength(30)
  expect(call?.coins).toBeGreaterThanOrEqual(50)

  const bought = seen(first, game => !!game.call?.active)
  const other = seen(second, () => true)
  const television = seen(tv, () => true)
  const villager = call!.villagers![7]
  first.emit('call', 'finns-inte')
  first.emit('call', villager.id)
  first.emit('call', villager.id)
  expect((await bought).call).toMatchObject({ coins: call!.coins - 50, active: { villager: villager.id, name: villager.name } })
  expect((await other).call?.active).toBeUndefined()
  expect((await television).call).toBeUndefined()

  const ended = seen(first, game => !game.call?.active)
  first.emit('hangup')
  expect((await ended).call?.coins).toBe(call!.coins - 50)
  expect(rejected).toBe(false)
})
