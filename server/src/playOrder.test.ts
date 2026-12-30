import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { drawPlaces, MINIGAMES, minigameAt, orderFor, PLACE_MINIGAME, startMinigame, type Minigame } from './playOrder.js'
import { createServer } from './server.js'
import { localStore } from './store.js'
import { startTiming } from './timing.js'

// Testgräns (#476): play() och view(), platsernas uppslag, och servern över Socket.IO med sparad session.
// Would you rather är alltid först och ligger därför utanför lottningen.
const NINE = ['ballongtavling', 'bokstavsgroten', 'gissa-tiden', 'julcharader', 'paketet', 'reaktionsfoto',
  'saker-pa-det-muntligt', 'skridskolopp', 'sorteringskampen']
const shuffled = () => drawPlaces([...MINIGAMES]) as Minigame[]
const players = ['a', 'b', 'c']
const context = { now: 1000, online: players }
const run = (game: Game, command: Command) => {
  const next = play(game, command, context)
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
const start = () => run(newGame(), { type: 'start', players })
const skip = (game: Game) => run(game, { type: 'host', action: 'skip' })
const prepare = (game: Game) => players.reduce((g, player) => run(g, { type: 'ready', phase: g.phase, player }), game)
const leavePlace = (game: Game) => run(players.reduce((g, player) => run(g, { type: 'done', player }), game), { type: 'next', player: 'a' })
/** Från start till finalen. `each` får spelet när minispelet på varje plats har börjat. */
function playThrough(game: Game, each: (game: Game) => void) {
  // Förbi Would you rather, resultatlistan (#760) och skärmen med vad som har hänt (#946).
  game = skip(skip(skip(run(game, { type: 'host', action: 'introdone' }))))
  while (game.phase !== 'final') {
    game = prepare(game)
    each(game)
    // Förbi minispelet, utfallet, resultatlistan (#760) och väntan.
    game = leavePlace(skip(skip(skip(skip(game)))))
  }
  return game
}

it('har varje minispel utom Would you rather exakt en gång, på sin plats, från start', () => {
  expect(newGame().order).toBeUndefined()
  for (let i = 0; i < 20; i++) expect([...start().order!].sort()).toEqual(NINE)
})

it('lottar platserna, så att minispelens ordning varierar mellan kvällarna', () => {
  const places = Object.keys(PLACE_MINIGAME)
  expect(orderFor(drawPlaces(places, () => 0))).not.toEqual(orderFor(drawPlaces(places, size => size - 1)))
  const first = new Set(Array.from({ length: 300 }, () => start().order![0]))
  expect([...first].sort()).toEqual(NINE)
})

it('behåller ordningen från introduktionen genom alla platser till finalen', () => {
  const game = start()
  const places: unknown[] = []
  const final = playThrough(game, at => {
    expect(at.order).toEqual(game.order)
    // Varje plats går att spela även när dess minispel inte är byggt.
    expect(at.minigame).toMatchObject({ finished: false })
    places.push(minigameAt(at))
  })
  expect(places).toEqual(game.order)
  expect(final.order).toEqual(game.order)
})

it('byter en placeholder mot ett riktigt minispel utan att ändra ordningen', () => {
  const order = shuffled()
  const place = order.indexOf('gissa-tiden')
  const at = (index: number): Game => ({ ...start(), order, phase: `round-${index + 2}` as Game['phase'] })
  const built = { 'gissa-tiden': startTiming }
  const swapped = startMinigame(at(place), context, built)
  expect(swapped.timing).toBeDefined()
  expect(swapped.order).toEqual(order)
  for (const index of order.keys()) if (index !== place) expect(startMinigame(at(index), context, built).timing).toBeUndefined()
})

it('visar aldrig ordningen eller kommande minispel för TV:n eller spelarna', () => {
  const secret = new RegExp(NINE.join('|') + '|"order"')
  const check = (game: Game) => { for (const viewer of [undefined, ...players]) expect(JSON.stringify(view(game, viewer, 1000))).not.toMatch(secret) }
  const game = start()
  check(game)
  check(playThrough(game, check))
})

it('spelar klart ett sparat spel som saknar ordning', () => {
  const saved = start()
  delete saved.order
  let places = 0
  const final = playThrough(saved, game => {
    expect(game.minigame).toMatchObject({ finished: false })
    places++
  })
  expect(places).toBe(9)
  expect(final.order).toBeUndefined()
})

const clients: Socket[] = []
let stop: (() => Promise<void>) | undefined
afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await stop?.()
  stop = undefined
})

it('har samma ordning efter att servern har startat om', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'tomteland-ordning-'))
  const path = join(directory, 'spel.sqlite')
  const open = async () => {
    const server = createServer(path)
    server.http.listen(0, '127.0.0.1')
    await nodeOnce(server.http, 'listening')
    stop = async () => { await server.io.close() }
    return (token: string) => {
      const socket = io('http://127.0.0.1:' + (server.http.address() as AddressInfo).port, { auth: { token }, reconnection: false })
      clients.push(socket)
      return socket
    }
  }
  const once = (socket: Socket, event: string) => new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
  const phase = (socket: Socket, wanted: string) => new Promise<void>(resolve => {
    socket.on('game', game => { if (game.phase === wanted) resolve() })
  })
  const stored = async (id: string) => {
    const store = localStore(path)
    const session = await store.find({ _id: id }, new Date())
    store.close()
    return session?.game?.order
  }
  try {
    const owner = randomUUID()
    let connect = await open()
    const tv = connect(owner)
    const [id] = await once(tv.emit('create'), 'room') as [string]
    for (const phone of [connect(randomUUID()), connect(randomUUID())]) await once(phone.emit('join', id).emit('level', 'adult'), 'roster')
    const intro = phase(tv, 'intro')
    tv.emit('start')
    await intro
    const order = await stored(id)
    expect([...order!].sort()).toEqual(NINE)

    for (const socket of clients.splice(0)) socket.close()
    await stop!()
    connect = await open()
    const again = connect(owner)
    const resumed = phase(again, 'intro')
    again.emit('create')
    await resumed
    // Ett nytt kommando efter omstarten sparar sessionen igen. Ordningen ska vara orörd.
    const paused = new Promise<void>(resolve => { again.on('game', game => { if (game.paused) resolve() }) })
    again.emit('host', 'pause')
    await paused
    expect(await stored(id)).toEqual(order)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})
