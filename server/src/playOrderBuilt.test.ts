import { once as nodeOnce } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import type { AddressInfo } from 'node:net'
import { io, type Socket } from 'socket.io-client'
import { describe, expect, it } from 'vitest'
import { createServer } from './server.js'
import { localStore } from './store.js'
import { newGame, play, view, type Command, type Game, type RoundContext } from './engine.js'
import type { Minigame } from './playOrder.js'

// Inkopplingarna (#723–#727, #729, #730): varje färdigt minispel startar på sin lottade plats,
// går att ta sig förbi och spelet går vidare. Testgräns: play() och view().
const players = ['a', 'b', 'c', 'd']
const context = (wired = true): RoundContext => ({ now: 1000, online: players, wired })
const run = (game: Game, command: Command, at = context()) => {
  const next = play(game, command, at)
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
/** Spelet har nått ”redo” före minispelet på plats 2, där `id` ligger. */
function preparing(id: Minigame, who = players, wired = true) {
  const at = { now: 1000, online: who, wired }
  let game = run(newGame(), { type: 'start', players: who }, at)
  game = { ...game, order: [id, ...game.order!.filter(other => other !== id)] }
  game = run(game, { type: 'host', action: 'introdone' }, at)
  game = run(game, { type: 'host', action: 'skip' }, at)
  return run(game, { type: 'host', action: 'skip' }, at)
}
const ready = (game: Game, who = players) => who.reduce((g, player) => run(g, { type: 'ready', phase: g.phase, player }, { now: 1000, online: who }), game)
const skip = (game: Game) => run(game, { type: 'host', action: 'skip' })

const BUILT: [Minigame, (game: Game) => unknown, RegExp][] = [
  ['gissa-tiden', game => game.timing, /två minuter/],
  ['sorteringskampen', game => game.sorting, /Sortera/],
  ['ballongtavling', game => game.sorting?.kind === 'balloons' ? game.sorting : undefined, /ballong/i],
  ['reaktionsfoto', game => game.reaction, /bild/],
  ['saker-pa-det-muntligt', game => game.bet, /Säker på det/],
  ['bokstavsgroten', game => game.letters, /bokstäver/i],
  ['rita-gissa', game => game.drawing, /ritar/i]
]

describe.each(BUILT)('%s i spelordningen', (id, state, about) => {
  it('förklaras i förberedelsen utan att namnge kommande minispel', () => {
    const shown = view(preparing(id), undefined, 1000).preparation!
    expect(shown.about).toMatch(about)
    expect(JSON.stringify(view(preparing(id), 'a', 1000))).not.toContain(id)
  })

  it('startar på sin plats när alla är redo', () => {
    const game = ready(preparing(id))
    expect(state(game)).toBeDefined()
    expect(game.minigame).toBeUndefined()
    expect(view(game, undefined, 1000).preparation).toBeUndefined()
  })

  it('går att hoppa över, ger de tre minuterna efteråt och lämnas vid nästa plats', () => {
    let game = skip(ready(preparing(id)))
    expect(game.wait?.after).toBe(true)
    game = skip(game)
    for (const player of players) game = run(game, { type: 'done', player })
    game = run(game, { type: 'next', player: 'a' })
    expect(game.phase).toBe('round-3')
    expect(state(game)).toBeUndefined()
    expect(game.drawingMatch).toBeUndefined()
  })
})

it('julcharader spelas på sin egen plats och på platser vars minispel inte är byggt', () => {
  for (const id of ['julcharader', 'saker-pa-det-fysiskt'] as const) {
    expect(ready(preparing(id)).minigame).toMatchObject({ finished: false })
  }
})

it('Rita-gissa för två eller tre spelare är inte byggt, så julcharader spelas i stället', () => {
  const three = players.slice(0, 3)
  const game = ready(preparing('rita-gissa', three), three)
  expect(game.drawing).toBeUndefined()
  expect(game.minigame).toMatchObject({ finished: false })
  expect(view(preparing('rita-gissa', three), undefined, 1000).preparation?.about).toMatch(/julfras/)
})

it('utan inkoppling (testläget) spelas julcharader på alla platser', () => {
  const game = ready(preparing('gissa-tiden', players, false))
  expect(game.timing).toBeUndefined()
  expect(game.minigame).toMatchObject({ finished: false })
})

it('paus och Klar går inte medan Rita-gissa pågår', () => {
  const game = ready(preparing('rita-gissa'))
  expect(play(game, { type: 'done', player: 'a' }, context())).toBeUndefined()
  expect(play(game, { type: 'next', player: 'a' }, context())).toBeUndefined()
})

// Webbläsartesterna spelar julcharader överallt, även mot den driftsatta dev-miljön: TV:n säger till när den ansluter.
it.each([[{}, true], [{ baraCharader: true }, undefined]] as const)('servern kopplar in minispelen om inte TV:n ber om julcharader (%o)', async (extra, wired) => {
  const directory = mkdtempSync(join(tmpdir(), 'tomteland-inkoppling-'))
  const path = join(directory, 'spel.sqlite')
  const server = createServer(path, Date.now, { minigames: true })
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const clients: Socket[] = []
  const connect = (auth: object) => {
    const socket = io('http://127.0.0.1:' + (server.http.address() as AddressInfo).port, { auth: { token: randomUUID(), ...auth }, reconnection: false })
    clients.push(socket)
    return socket
  }
  const once = (socket: Socket, event: string) => new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
  try {
    const tv = connect(extra)
    const [id] = await once(tv.emit('create'), 'room') as [string]
    for (const phone of [connect({}), connect({})]) await once(phone.emit('join', id).emit('level', 'adult'), 'roster')
    const intro = new Promise<void>(resolve => { tv.on('game', game => { if (game.phase === 'intro') resolve() }) })
    tv.emit('start')
    await intro
    const store = localStore(path)
    const session = await store.find({ _id: String(id) }, new Date())
    store.close()
    expect(session?.game?.wired).toBe(wired)
  } finally {
    for (const socket of clients) socket.close()
    await server.io.close()
    rmSync(directory, { recursive: true, force: true })
  }
})

it.each(BUILT)('%s visar inte den förra julcharaden som ligger kvar från platsen innan', (id, state) => {
  const before = ready(preparing('julcharader'))
  const game = ready({ ...preparing(id), minigame: { ...before.minigame!, finished: true }, teams: before.teams })
  expect(state(game)).toBeDefined()
  expect(game.minigame).toBeUndefined()
  expect(game.teams).toBeUndefined()
  expect(view(game, undefined, 1000).minigame).toBeUndefined()
})
