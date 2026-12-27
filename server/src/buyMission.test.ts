import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import type { GameView } from '@tomteland/shared'
import { newGame, play, view, type Game } from './engine.js'
import { createServer } from './server.js'

// Testgräns (#219): spelmotorns play() och view(), samt servern med TV och två mobiler över Socket.IO.
const players = ['a', 'b', 'c']
const at = (now: number) => ({ now, online: players })

function detective(coins: Record<string, number> = { a: 120, b: 49 }): Game {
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
const buy = (game: Game, player = 'a') => play(game, { type: 'buymission', player }, at(2000))

it('drar 50 en gång och lägger en ostartad uppdragssymbol bara hos köparen', () => {
  const bought = buy(detective())!
  expect(bought.coins?.a).toBe(70)
  expect(view(bought, 'a', 2000).missions).toEqual([{ id: expect.any(String) }])
  expect(view(bought, 'b', 2000).missions).toBeUndefined()
  expect(view(bought, undefined, 2000).missions).toBeUndefined()
  expect(view(bought, 'a', 2000).call).toEqual({ price: 50, coins: 70, open: false })
})

it('högst ett köp per plats, samtal eller uppdrag', () => {
  const mission = buy(detective())!
  expect(buy(mission)).toBeUndefined()
  expect(play(mission, { type: 'call', player: 'a', villager: 'N05' }, at(2000))).toBeUndefined()
  const call = play(detective(), { type: 'call', player: 'a', villager: 'N05' }, at(2000))!
  expect(buy(call)).toBeUndefined()
})

it('stoppar köp med för lågt saldo, utanför fönstret, under paus och för den som lämnat', () => {
  expect(buy(detective(), 'b')).toBeUndefined()
  expect(buy(detective(), 'c')).toBeUndefined()
  expect(buy(detective(), 'x')).toBeUndefined()
  expect(buy({ ...detective(), wait: undefined })).toBeUndefined()
  expect(buy(play(detective(), { type: 'pause', player: 'b' }, at(1500))!)).toBeUndefined()
  expect(buy({ ...detective(), left: ['a'] })).toBeUndefined()
})

it('säger i sammanställningen hur många uppdrag som köpts, aldrig av vem', () => {
  const bought = buy(detective())!
  // Resultatet har en egen skärm (#760).
  const over: Game = { ...bought, wait: undefined, summary: 'scores' }
  expect(view(over, undefined, 2000).result?.missions).toBe(1)
  expect(view({ ...over, phase: 'round-3' }, undefined, 2000).result?.missions).toBe(0)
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
function connect(token: string = randomUUID()) {
  const { port } = server!.http.address() as AddressInfo
  const socket = io('http://127.0.0.1:' + port, { auth: { token }, reconnection: false })
  clients.push(socket)
  return socket
}

it('servern debiterar dubbeltryck en gång, döljer köpet för andra och behåller det efter återanslutning', async () => {
  server = createServer(':memory:', () => 1_000_000, { devTools: true })
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const tv = connect()
  const [id] = await once(tv.emit('create'), 'room')
  const token = randomUUID()
  const first = connect(token)
  const second = connect()
  for (const phone of [first, second]) await once(phone.emit('join', id).emit('level', 'adult'), 'roster')
  let rejected = false
  first.on('rejected', () => { rejected = true })

  const offered = seen(first, game => !!game.call?.open)
  tv.emit('devJump', 'call')
  const coins = (await offered).call!.coins

  const bought = seen(first, game => !!game.missions)
  const other = seen(second, () => true)
  const television = seen(tv, () => true)
  first.emit('buyMission')
  first.emit('buyMission')
  const view = await bought
  expect(view.call).toMatchObject({ coins: coins - 50, open: false })
  expect(view.missions).toHaveLength(1)
  expect((await other).missions).toBeUndefined()
  expect((await television).missions).toBeUndefined()

  first.close()
  const again = connect(token)
  const restored = seen(again, game => !!game.missions)
  again.emit('join', id)
  expect((await restored).missions).toEqual(view.missions)
  expect((await restored).call?.coins).toBe(coins - 50)
  expect(rejected).toBe(false)
})
