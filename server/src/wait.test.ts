import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { io, type Socket } from 'socket.io-client'
import { expect, it } from 'vitest'
import type { GameView } from '@tomteland/shared'
import { newGame, play, view, type Game } from './engine.js'
import { narration } from './narration.js'
import { createServer } from './server.js'

// Testgräns (#322): spelmotorns play() och view() med styrd klocka, samt serverns klocktick.
const players = ['a', 'b', 'c']
const at = (now: number, online = players) => ({ now, online })
const skip = (game: Game, now: number) => play(game, { type: 'host', action: 'skip' }, at(now))!
const timeout = (game: Game, now: number) => play(game, { type: 'timeout' }, at(now))

// Introt och Would you rather hoppas över vid tiden 1000, då gruppen kommer till första platsen.
function arrive() {
  const game = play(newGame(), { type: 'start', players })!
  // Förbi Would you rather och skärmen med vad som har hänt (#946).
  return skip(skip(skip(play(game, { type: 'host', action: 'introdone' }, at(1000))!, 1000), 1000), 1000)
}

function prepare(game: Game, now: number) {
  for (const player of players) game = play(game, { type: 'ready', phase: game.phase, player }, at(now))!
  return game
}

it('minispelet kan inte starta förrän 180 sekunder har gått, sedan gäller redo-steget', () => {
  const game = arrive()
  expect(view(game, undefined, 1000).wait).toEqual({ after: false, remaining: 180000 })
  expect(view(game, 'a', 61000).wait).toEqual({ after: false, remaining: 120000 })
  expect(view(game).preparation).toBeUndefined()
  for (const command of [
    { type: 'ready', phase: 'round-2', player: 'a' }, { type: 'done', player: 'a' }, { type: 'next', player: 'a' }
  ] as const) expect(play(game, command, at(2000))).toBeUndefined()
  expect(timeout(game, 180999)).toBeUndefined()
  const open = timeout(game, 181000)!
  expect(view(open).wait).toBeUndefined()
  expect(view(open).preparation?.missing).toEqual([1, 2, 3])
  expect(view(prepare(open, 182000), undefined, 182000).minigame?.finished).toBe(false)
})

it('gruppen kan inte lämna platsen förrän 180 sekunder har gått efter minispelet', () => {
  const playing = prepare(skip(arrive(), 2000), 3000)
  expect(view(playing).wait).toBeUndefined()
  // Hoppar till sista av de sex charaderna (#577), så att minispelet är slut efter den.
  const last = { ...playing, series: { ...playing.series!, index: 5 } }
  let game: Game = last
  for (const player of ['b', 'c']) {
    const card = view(game, player, 20000).minigame!.cards!.find(c => c.text === view(last, 'a', 20000).minigame!.prompt)!.id
    game = play(game, { type: 'charadeguess', phase: 'round-2', player, card }, at(30000))!
  }
  expect(view(game).minigame).toMatchObject({ finished: true, correct: [2, 3] })
  // Förbi utfallet och resultatlistan (#760).
  game = skip(skip(game, 30000), 30000)
  expect(view(game, undefined, 30000).wait).toEqual({ after: true, remaining: 180000 })
  for (const player of players) game = play(game, { type: 'done', player }, at(31000))!
  expect(play(game, { type: 'next', player: 'a' }, at(209999))).toBeUndefined()
  expect(timeout(game, 209999)).toBeUndefined()
  game = timeout(game, 210000)!
  expect(view(game).wait).toBeUndefined()
  const next = play(game, { type: 'next', player: 'a' }, at(211000))!
  expect(next.phase).toBe('round-3')
  expect(view(next, undefined, 211000).wait).toEqual({ after: false, remaining: 180000 })
  // Förra platsens resultat visas inte på den nya, och larmet spelas först när fönstret är slut.
  expect(view(next).minigame).toBeUndefined()
  expect(narration(next)).toBeUndefined()
})

it('fönstret efter börjar även när minispelet hoppas över eller bryts för att spelare lämnar', () => {
  const playing = prepare(skip(arrive(), 2000), 3000)
  // Förbi utfallet och resultatlistan (#760).
  const past = (game: Game, now: number) => skip(skip(game, now), now)
  expect(view(past(skip(playing, 4000), 4000), undefined, 4000).wait).toEqual({ after: true, remaining: 180000 })
  // Med tre spelare fortsätter de andra när en lämnar (#577). Under två kvar bryts minispelet.
  const one = play(playing, { type: 'leave', player: 'a' }, at(5000))!
  expect(view(one, undefined, 5000).wait).toBeUndefined()
  const left = play(one, { type: 'leave', player: 'b' }, at(5000))!
  expect(view(past(left, 5000), undefined, 5000).wait).toEqual({ after: true, remaining: 180000 })
})

it('paus fryser tiden tills spelet fortsätter', () => {
  const paused = play(arrive(), { type: 'host', action: 'pause' }, at(61000))!
  expect(view(paused, undefined, 900000).wait).toEqual({ after: false, remaining: 120000 })
  expect(timeout(paused, 900000)).toBeUndefined()
  const resumed = play(paused, { type: 'host', action: 'resume' }, at(900000))!
  expect(view(resumed, undefined, 900000).wait?.remaining).toBe(120000)
  expect(timeout(resumed, 1019999)).toBeUndefined()
  expect(view(timeout(resumed, 1020000)!).preparation).toBeDefined()
})

it('spelarnas paus fryser också, och en majoritet startar tiden igen', () => {
  let game = play(arrive(), { type: 'pause', player: 'b' }, at(31000))!
  expect(view(game, 'a', 500000).wait?.remaining).toBe(150000)
  for (const player of ['a', 'b']) game = play(game, { type: 'resume', player }, at(500000))!
  expect(view(game, 'a', 510000).wait?.remaining).toBe(140000)
})

it('TV:ns hoppa över avslutar fönstret, även under paus', () => {
  const before = skip(arrive(), 2000)
  expect(view(before).wait).toBeUndefined()
  expect(view(before).preparation).toBeDefined()
  // Minispelet, utfallet och resultatlistan (#760), sedan väntan.
  const after = skip(skip(skip(skip(prepare(before, 3000), 4000), 4000), 4000), 5000)
  expect(view(after).wait).toBeUndefined()
  expect(view(after).minigame).toMatchObject({ finished: true })
  const paused = play(arrive(), { type: 'host', action: 'pause' }, at(2000))!
  expect(view(skip(paused, 3000)).wait).toBeUndefined()
})

it('servern stänger fönstret i tid, och återanslutning visar samma återstående tid', async () => {
  let time = 1000
  const server = createServer(':memory:', () => time)
  server.http.listen(0, '127.0.0.1')
  await once(server.http, 'listening')
  const { port } = server.http.address() as AddressInfo
  const clients: Socket[] = []
  const connect = (token: string) => {
    const socket = io('http://127.0.0.1:' + port, { auth: { token }, reconnection: false })
    clients.push(socket)
    return socket
  }
  const next = (socket: Socket, match: (game: GameView) => boolean) => new Promise<GameView>(resolve => {
    const listener = (game: GameView) => {
      if (!match(game)) return
      socket.off('game', listener)
      resolve(game)
    }
    socket.on('game', listener)
  })

  const owner = randomUUID()
  const tokens = [randomUUID(), randomUUID()]
  const tv = connect(owner)
  const [id] = await new Promise<string[]>(resolve => tv.once('room', (...a) => resolve(a)).emit('create'))
  const phones = tokens.map(connect)
  for (const phone of phones) await new Promise(resolve => phone.once('private', resolve).emit('join', id).emit('level', 'adult'))
  const intro = next(tv, game => game.phase === 'intro')
  tv.emit('start')
  await intro
  const wyr = next(tv, game => !!game.wyr)
  tv.emit('host', 'introdone')
  await wyr
  const scores = next(tv, game => game.summary === 'scores')
  tv.emit('host', 'skip')
  await scores
  const news = next(tv, game => !!game.news)
  tv.emit('host', 'skip')
  await news
  const arrived = next(tv, game => !!game.wait)
  tv.emit('host', 'skip')
  expect((await arrived).wait).toEqual({ after: false, remaining: 180000 })

  time += 60000
  phones[0].close()
  const phone = connect(tokens[0])
  const again = next(phone, game => !!game.wait)
  phone.emit('join', id).emit('level', 'adult')
  expect((await again).wait).toEqual({ after: false, remaining: 120000 })

  const open = next(tv, game => !!game.preparation)
  time += 120000
  expect((await open).wait).toBeUndefined()

  for (const socket of clients) socket.close()
  await server.io.close()
})

it('frånkopplad TV fryser väntetiden, men inte en frånkopplad mobil', async () => {
  let time = 1000
  const server = createServer(':memory:', () => time)
  server.http.listen(0, '127.0.0.1')
  await once(server.http, 'listening')
  const { port } = server.http.address() as AddressInfo
  const clients: Socket[] = []
  const connect = (token: string) => {
    const socket = io('http://127.0.0.1:' + port, { auth: { token }, reconnection: false })
    clients.push(socket)
    return socket
  }
  const next = (socket: Socket, match: (game: GameView) => boolean) => new Promise<GameView>(resolve => {
    const listener = (game: GameView) => {
      if (!match(game)) return
      socket.off('game', listener)
      resolve(game)
    }
    socket.on('game', listener)
  })

  const owner = randomUUID()
  const tv = connect(owner)
  const [id] = await new Promise<string[]>(resolve => tv.once('room', (...a) => resolve(a)).emit('create'))
  const phones = [connect(randomUUID()), connect(randomUUID())]
  for (const phone of phones) await new Promise(resolve => phone.once('private', resolve).emit('join', id).emit('level', 'adult'))
  const intro = next(tv, game => game.phase === 'intro')
  tv.emit('start')
  await intro
  const wyr = next(tv, game => !!game.wyr)
  tv.emit('host', 'introdone')
  await wyr
  const scores = next(tv, game => game.summary === 'scores')
  tv.emit('host', 'skip')
  await scores
  const news = next(tv, game => !!game.news)
  tv.emit('host', 'skip')
  await news
  const arrived = next(phones[0], game => !!game.wait)
  tv.emit('host', 'skip')
  await arrived

  time += 30000
  const without = next(phones[0], () => true)
  phones[1].close()
  expect((await without).paused).toBe(false)

  const paused = next(phones[0], game => game.paused)
  // Även en TV som legat i bakgrunden räknas som tappad.
  await new Promise<void>(resolve => tv.emit('visibility', true, resolve))
  tv.close()
  expect((await paused).wait).toEqual({ after: false, remaining: 150000 })

  time += 600000
  const back = connect(owner)
  const again = next(back, game => !!game.wait)
  back.emit('create')
  expect(await again).toMatchObject({ paused: true, wait: { after: false, remaining: 150000 } })

  for (const socket of clients) socket.close()
  await server.io.close()
})
