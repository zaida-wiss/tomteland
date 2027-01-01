import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { randomUUID } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import type { GameView } from '@tomteland/shared'
import { NISSAR } from './nisseTexter.js'
import { createServer } from './server.js'

const clients: Socket[] = []
let server: ReturnType<typeof createServer>
let directory: string

async function start(now = Date.now) {
  directory ??= mkdtempSync(join(tmpdir(), 'tomteland-game-'))
  server = createServer(join(directory, 'sessions.sqlite'), now)
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
}

function connect(token: string = randomUUID()) {
  const { port } = server.http.address() as AddressInfo
  const socket = io('http://127.0.0.1:' + port, { auth: { token }, reconnection: false })
  clients.push(socket)
  return socket
}

afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server.io.close()
  rmSync(directory, { recursive: true })
})

function view(socket: Socket, match: (game: GameView) => boolean = () => true) {
  return new Promise<GameView>(resolve => {
    const listener = (game: GameView) => {
      if (!match(game)) return
      socket.off('game', listener)
      resolve(game)
    }
    socket.on('game', listener)
  })
}

function rejected(socket: Socket) {
  return new Promise(resolve => socket.once('rejected', resolve))
}

it('TV startar spelet och servern styr klarmarkering, övergång, paus och återstart', async () => {
  await start()
  const owner = randomUUID()
  const tokens = [randomUUID(), randomUUID(), randomUUID()]
  const tv = connect(owner)
  const lobby = view(tv)
  const [id] = await new Promise<string[]>(resolve => tv.once('room', (...a) => resolve(a)).emit('create'))
  expect(await lobby).toMatchObject({ phase: 'lobby' })
  const phones = tokens.map(token => connect(token))
  for (const phone of phones) await new Promise(resolve => phone.once('private', resolve).emit('join', id).emit('level', 'adult'))

  const lobbyStart = rejected(phones[0])
  phones[0].emit('start')
  await lobbyStart
  const intro = view(phones[1], game => game.phase === 'intro')
  tv.emit('start')
  // Berättartexten visas tyst i mobilerna (#346, beslut 2026-12-22).
  expect(await intro).toEqual({ phase: 'intro', tone: 'family', paused: false, players: 3, present: 3, done: 0, starters: 0, needed: 2, guessOpen: false,
    // Alternativen till misstankarna finns från början (beslut 2026-12-23, #576).
    choices: { item: expect.any(Array), place: expect.any(Array), motive: expect.any(Array) },
    narrationText: expect.any(String),
    // Berättaren pratar just nu: mobilen säger ”Titta på TV:n” (#583).
    narrating: true,
    // Namnet följer kroppen (beslut 2026-12-28).
    names: Array(3).fill(expect.toBeOneOf(Object.values(NISSAR).map(n => n.namn))),
    // Alla 30 nissar går att misstänka (#1217).
    nissar: Object.entries(NISSAR).map(([id, n]) => ({ id, name: n.namn })),
    me: { done: false, started: false, left: false } })
  const late = connect()
  // #1317 (beslut 2026-12-30): den som kommer efter start får välja nisse i stället för att nekas.
  const arriving = view(late)
  late.emit('join', id)
  expect((await arriving).joining).toBe('choose')

  // En frånkopplad nisse som inte har lämnat spelet stoppar aldrig övergången,
  // men anslutna nissar som inte är klara väntas det fortfarande på.
  phones[2].close()
  const firstDone = view(phones[0], game => game.me?.done === true)
  phones[0].emit('done')
  await firstDone
  // #894: ett nekat next skickar om vyn i stället för `rejected`, och ingenting går vidare.
  const resent = view(phones[0])
  phones[0].emit('next')
  expect(await resent).toMatchObject({ phase: 'intro', done: 1 })
  const second = view(phones[1], game => game.me?.done === true)
  phones[1].emit('done')
  await second

  await server.io.close()
  await start()
  const tvAgain = connect(owner)
  await new Promise(resolve => tvAgain.once('room', resolve).emit('create'))
  const returning = connect(tokens[2])
  const resumedView = view(returning)
  returning.emit('join', id).emit('level', 'adult')
  expect(await resumedView).toMatchObject({ phase: 'intro', done: 0, present: 1, me: { done: false } })
  const round = view(tvAgain, game => game.phase === 'round-2')
  const wyr = view(tvAgain, game => !!game.wyr)
  returning.emit('done')
  returning.emit('next')
  await wyr
  tvAgain.emit('host', 'skip')
  expect(await round).toMatchObject({ done: 0, paused: false })
  expect((await round).me).toBeUndefined()

  const paused = view(tvAgain, game => game.paused)
  returning.emit('pause')
  await paused
  const first = view(tvAgain, game => game.starters === 1)
  returning.emit('resume')
  await first
  const playing = view(tvAgain, game => !game.paused)
  const other = connect(tokens[0])
  other.emit('join', id).emit('level', 'adult')
  await view(other)
  other.emit('resume')
  expect(await playing).toMatchObject({ phase: 'round-2', starters: 0 })
})

it('en spelare som lämnar räknas inte längre och kan inte agera', async () => {
  await start()
  const tv = connect()
  const [id] = await new Promise<string[]>(resolve => tv.once('room', (...a) => resolve(a)).emit('create'))
  const phones = [connect(), connect(), connect()]
  for (const phone of phones) await new Promise(resolve => phone.once('private', resolve).emit('join', id).emit('level', 'adult'))
  const intro = view(tv, game => game.phase === 'intro')
  tv.emit('start')
  await intro
  const left = view(phones[2], game => game.me?.left === true)
  phones[2].emit('leave')
  expect(await left).toMatchObject({ players: 2, needed: 2 })
  const ignored = rejected(phones[2])
  phones[2].emit('done')
  await ignored
  for (const phone of phones.slice(0, 2)) phone.emit('done')
  const round = view(tv, game => game.phase === 'round-2')
  const wyr = view(tv, game => !!game.wyr)
  await view(tv, game => game.done === 2)
  phones[0].emit('next')
  await wyr
  tv.emit('host', 'skip')
  await round
})

async function charade(tokens: string[], now = Date.now) {
  await start(now)
  const tv = connect()
  const [id] = await new Promise<string[]>(resolve => tv.once('room', (...a) => resolve(a)).emit('create'))
  const phones = tokens.map(token => connect(token))
  for (const phone of phones) await new Promise(resolve => phone.once('private', resolve).emit('join', id).emit('level', 'adult'))
  const intro = view(tv, game => game.phase === 'intro')
  tv.emit('start')
  await intro
  const ready = view(tv, game => game.done === phones.length)
  for (const phone of phones) phone.emit('done')
  await ready
  // Would you rather spelas före första rundan; de här testerna gäller första rundan, så TV:n hoppar över det.
  const wyr = view(tv, game => !!game.wyr)
  const waiting = view(tv, game => !!game.preparation)
  phones[0].emit('next')
  await wyr
  // Förbi skärmen med vad som har hänt (#946).
  const scores = view(tv, game => game.summary === 'scores')
  tv.emit('host', 'skip')
  await scores
  const news = view(tv, game => !!game.news)
  tv.emit('host', 'skip')
  await news
  tv.emit('host', 'skip')
  // Förbi de tre minuterna före minispelet (#322).
  tv.emit('host', 'skip')
  await waiting
  const first = [tv, ...phones].map(client => view(client, game => !!game.minigame))
  for (const phone of phones) phone.emit('ready', 'round-2')
  return { tv, phones, id, first: await Promise.all(first) }
}

it('synkar en julcharad och samma vinnare på TV och mobiler', async () => {
  let now = Date.now()
  const { tv, phones, first } = await charade([randomUUID(), randomUUID()], () => now)
  expect(first[0].minigame).toMatchObject({ actor: 1 })
  expect(first[1].minigame?.prompt).toBeTruthy()
  expect(first[2].minigame).not.toHaveProperty('prompt')
  const card = first[2].minigame!.cards!.find(c => c.text === first[1].minigame!.prompt)!.id
  const outcome = [tv, ...phones].map(client => view(client, game => !!game.minigame?.finished))
  // Klockan går efter nedräkningen och läsningen.
  now += 13000
  phones[1].emit('charadeguess', 'round-2', card)
  const results = await Promise.all(outcome)
  // Enda gissaren hade rätt: charaden är slut och resultatet visas (#974).
  for (const result of results) expect(result.minigame).toMatchObject({ correct: [2], points: [40, 80], actor: 1, finished: true })
})

it('pausar allas julcharad vid avbrott och behåller den visandes privata uppdrag', async () => {
  const tokens = [randomUUID(), randomUUID(), randomUUID()]
  const { tv, phones, first, id } = await charade(tokens)
  const paused = view(tv)
  phones[0].close()
  expect(await paused).toMatchObject({ paused: true })
  const actor = connect(tokens[0])
  const returned = view(actor)
  actor.emit('join', id).emit('level', 'adult')
  expect((await returned).minigame).not.toHaveProperty('prompt')
  const resumed = view(actor, g => !g.paused)
  actor.emit('resume')
  phones[1].emit('resume')
  expect((await resumed).minigame?.prompt).toBe(first[1].minigame?.prompt)
})

it('fortsätter en julcharad under appbyte och låter spelaren komma tillbaka direkt', async () => {
  const tokens = [randomUUID(), randomUUID()]
  const { tv, phones, id } = await charade(tokens)
  await new Promise<void>(resolve => phones[1].emit('visibility', true, resolve))
  const changed = view(tv)
  phones[1].close()
  expect(await changed).toMatchObject({ paused: false })
  const guest = connect(tokens[1])
  const returned = view(guest)
  guest.emit('join', id).emit('level', 'adult')
  expect((await returned).minigame).toMatchObject({ spectator: false, finished: false })
})

it('servern avslutar en julcharad även utan spelarkommandon', async () => {
  let now = Date.now()
  const { tv } = await charade([randomUUID(), randomUUID()], () => now)
  const result = view(tv)
  now += 149000
  expect((await result).minigame).toMatchObject({ finished: true, turn: 1, actor: 1, correct: [], points: [0, 0] })
})

// #974: resultatet efter en charad väntar inte på den som kopplar från efter att de andra har tryckt Klar.
it('går vidare från charadresultatet när den sista som saknas kopplar från', async () => {
  let now = Date.now()
  const { tv, phones } = await charade([randomUUID(), randomUUID()], () => now)
  const result = view(tv, game => game.summary === 'round')
  now += 149000
  await result
  const pressed = view(tv, game => game.doneSeats?.length === 1)
  phones[0].emit('done')
  await pressed
  const moved = view(tv, game => !game.summary)
  phones[1].close()
  // #1075: nästa charad väntar på Redo.
  expect(await moved).toMatchObject({ preparation: { round: 2, rounds: 6 } })
})

it('visar en frånkopplad nisse som saknad direkt när gruppen väntar', async () => {
  await start()
  const tv = connect()
  const id = await new Promise<string>(resolve => tv.once('room', resolve).emit('create'))
  const phones = [connect(), connect()]
  for (const phone of phones) await new Promise(resolve => phone.once('private', resolve).emit('join', id).emit('level', 'adult'))
  const intro = view(tv, game => game.phase === 'intro')
  tv.emit('start')
  await intro
  const done = view(tv, game => game.done === 2)
  for (const phone of phones) phone.emit('done')
  await done
  // Would you rather spelas före första rundan; de här testerna gäller första rundan, så TV:n hoppar över det.
  const wyr = view(tv, game => !!game.wyr)
  const waiting = view(tv, game => !!game.preparation)
  phones[0].emit('next')
  await wyr
  // Förbi skärmen med vad som har hänt (#946).
  const scores = view(tv, game => game.summary === 'scores')
  tv.emit('host', 'skip')
  await scores
  const news = view(tv, game => !!game.news)
  tv.emit('host', 'skip')
  await news
  tv.emit('host', 'skip')
  // Förbi de tre minuterna före minispelet (#322).
  tv.emit('host', 'skip')
  await waiting
  const one = view(tv)
  phones[0].emit('ready', 'round-2')
  expect((await one).preparation?.missing).toEqual([2])
  const disconnected = view(tv)
  phones[0].close()
  expect((await disconnected).preparation?.missing).toEqual([1, 2])
})

async function hostedGame() {
  await start()
  const tv = connect(randomUUID())
  const [id] = await new Promise<string[]>(resolve => tv.once('room', (...a) => resolve(a)).emit('create'))
  const phones = [connect(), connect(), connect()]
  for (const phone of phones) await new Promise(resolve => phone.once('private', resolve).emit('join', id).emit('level', 'adult'))
  const intro = view(tv, game => game.phase === 'intro')
  tv.emit('start')
  await intro
  return { tv, phones, id }
}

it('bara TV:n kan pausa, fortsätta, börja om och ta bort spelare, och dubbla tryck kastar ingen ur spelet', async () => {
  const { tv, phones } = await hostedGame()
  const blocked = rejected(phones[0])
  phones[0].emit('host', 'pause')
  await blocked

  const paused = view(phones[1], game => game.paused)
  tv.emit('host', 'pause')
  tv.emit('host', 'pause')
  expect((await paused).paused).toBe(true)
  const resumed = view(phones[1], game => !game.paused)
  tv.emit('host', 'resume')
  expect((await resumed).paused).toBe(false)

  const removed = view(phones[0], game => game.players === 2)
  tv.emit('host', 'remove', 3)
  expect((await removed).players).toBe(2)

  const lobby = view(phones[0], game => game.phase === 'lobby')
  tv.emit('host', 'restart')
  expect((await lobby).phase).toBe('lobby')
  expect(tv.connected).toBe(true)
})

it('TV:n kan avsluta hela spelet så att telefonerna får besked och ingen kan gå med igen', async () => {
  const { tv, phones, id } = await hostedGame()
  const notEnded = rejected(phones[0])
  phones[0].emit('end')
  await notEnded

  const told = phones.map(phone => new Promise(resolve => phone.once('ended', resolve)))
  const tvTold = new Promise(resolve => tv.once('ended', resolve))
  tv.emit('end')
  await Promise.all([...told, tvTold])

  const late = connect()
  const refused = rejected(late)
  late.emit('join', id).emit('level', 'adult')
  await refused
})

it('Would you rather: avslöjandet väntar inte på en nisse som kopplar från efter att de andra svarat', async () => {
  const { tv, phones } = await hostedGame()
  const started = view(tv, game => game.wyr?.stage === 'placing')
  tv.emit('host', 'introdone')
  await started
  const answered = view(tv, game => game.wyr?.answered.length === 2)
  phones[0].emit('wyr', 0, 0)
  phones[1].emit('wyr', 1, 1)
  await answered
  const revealed = view(tv, game => game.wyr?.stage === 'reveal')
  phones[2].close()
  expect((await revealed).wyr?.stage).toBe('reveal')
})
