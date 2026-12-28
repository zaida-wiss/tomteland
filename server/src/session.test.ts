import { once as nodeOnce } from 'node:events'
import type { AddressInfo } from 'node:net'
import { createHash, randomUUID } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { io, type Socket } from 'socket.io-client'
import type { ElfProfile } from '@tomteland/shared'
import { afterEach, expect, it } from 'vitest'
import { createServer } from './server.js'
import { localStore } from './store.js'
import { newGame } from './engine.js'

const clients: Socket[] = []
let server: ReturnType<typeof createServer>
let directory: string
let now = Date.now()

async function start() {
  directory ??= mkdtempSync(join(tmpdir(), 'tomteland-'))
  server = createServer(join(directory, 'sessions.sqlite'), () => now)
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
}

function connect(token: string) {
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

it('TV får samma rum och klockslag efter serveromstart', async () => {
  await start()
  const token = randomUUID()
  const tv = connect(token)
  tv.emit('create')
  const [id] = await once(tv, 'room')
  tv.emit('ring')
  await once(tv, 'state')
  await server.io.close()
  await start()
  const resumed = connect(token)
  const state = once(resumed, 'state')
  resumed.emit('create')
  expect(await once(resumed, 'room')).toEqual([id])
  expect(await state).toEqual([{players: 0, rings: 1}])
})

it('mobilens privata kod överlever omstart och delas inte med en annan mobil', async () => {
  await start()
  const owner = randomUUID()
  const player = randomUUID()
  const [id] = await once(connect(owner).emit('create'), 'room')
  const [secret] = await once(connect(player).emit('join', id).emit('level', 'adult'), 'private')
  await server.io.close()
  await start()
  await once(connect(owner).emit('create'), 'room')
  expect(await once(connect(player).emit('join', id).emit('level', 'adult'), 'private')).toEqual([secret])
  expect(await once(connect(randomUUID()).emit('join', id).emit('level', 'adult'), 'private')).not.toEqual([secret])
})

it('ett orört spel finns kvar i 14 dagar och är borta därefter, oavsett återanslutning', async () => {
  await start()
  const owner = randomUUID()
  const hour = 3600000
  const tv = connect(owner)
  const ready = once(tv, 'state')
  const [id] = await once(tv.emit('create'), 'room')
  await ready
  await server.io.close()
  now += 14 * 24 * hour - hour
  await start()
  expect(await once(connect(owner).emit('create'), 'room')).toEqual([id])
  await server.io.close()
  now += hour
  await start()
  expect(await once(connect(owner).emit('create'), 'room')).not.toEqual([id])
})

function once(socket: Socket, event: string) {
  return new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
}

it('behåller spelnummer och återstående spärrtid över serveromstart', async () => {
  await start()
  const owner = randomUUID()
  const player = randomUUID()
  const [code] = await once(connect(owner).emit('create'), 'code')
  const phone = connect(player)
  for (let i = 0; i < 5; i++) await once(phone.emit('joinCode', '?'), 'rejected')
  await server.io.close()
  await start()
  expect(await once(connect(owner).emit('create'), 'code')).toEqual([code])
  const back = connect(player)
  const result = Promise.race([once(back, 'rejected'), once(back, 'private')])
  back.emit('joinCode', code)
  expect(await result).toEqual([])
  now += 60000
  expect(await once(back.emit('joinCode', code), 'private')).toHaveLength(1)
})

// #15 – publika Socket.IO-vyer. Mobilen ska bara få den egna nissen.
it('fyra unika nissar på TV, en egen nisse per mobil även efter serveromstart', async () => {
  await start()
  const owner = randomUUID()
  const tv = connect(owner)
  const ready = once(tv, 'roster')
  const [id] = await once(tv.emit('create'), 'room')
  await ready
  const tokens = Array.from({ length: 4 }, () => randomUUID())
  const elves: unknown[] = []
  for (const token of tokens) {
    const phone = connect(token)
    const updated = once(tv, 'roster')
    const [mine] = await once(phone.emit('join', id).emit('level', 'adult'), 'roster')
    expect(mine).toEqual([{
      id: expect.stringMatching(/^N(0[1-9]|[12][0-9]|30)$/),
      seat: elves.length + 1, name: expect.stringMatching(/^(?!Nisse \d*$).+/), coins: 0, status: 'online'
    }])
    elves.push({ ...(mine as object[])[0], level: 'adult' })
    expect(await updated).toEqual([elves])
  }
  expect(new Set(elves.map(elf => (elf as { id: string }).id)).size).toBe(4)
  expect(await once(tv.emit('ring'), 'roster')).toEqual([elves])
  await server.io.close()
  await start()
  const returning = connect(tokens[1])
  expect(await once(returning.emit('join', id).emit('level', 'adult'), 'roster')).toEqual([[elves[1]]])
})

it('TV särskiljer tillfälligt avbrott och utträde men visar nissarna i båda fallen', async () => {
  await start()
  const tv = connect(randomUUID())
  const ready = once(tv, 'roster')
  const [id] = await once(tv.emit('create'), 'room')
  await ready
  const first = connect(randomUUID())
  const second = connect(randomUUID())
  await Promise.all([once(tv, 'roster'), once(first.emit('join', id).emit('level', 'adult'), 'roster')])
  await Promise.all([once(tv, 'roster'), once(second.emit('join', id).emit('level', 'adult'), 'roster')])
  const [original] = await once(tv.emit('start'), 'roster') as [{ id: string }[]]
  const offline = once(tv, 'roster')
  first.close()
  expect(await offline).toMatchObject([[
    { id: original[0].id, status: 'offline' }, { id: original[1].id, status: 'online' }
  ]])
  const left = once(tv, 'roster')
  second.emit('leave')
  expect(await left).toMatchObject([[
    { id: original[0].id, status: 'offline' }, { id: original[1].id, status: 'left', coins: 0 }
  ]])
})

it('frivilligt exempelansikte följer bara den egna nissen, kan tas bort och löper ut med rummet', async () => {
  await start()
  const owner = randomUUID()
  const tv = connect(owner)
  const ready = once(tv, 'roster')
  const [id] = await once(tv.emit('create'), 'room')
  await ready
  const phone = connect(randomUUID())
  const other = connect(randomUUID())
  async function change(client: Socket, event: string, value?: unknown) {
    const next = once(tv, 'roster')
    client.emit(event, value)
    if (event === 'join') client.emit('level', 'adult')
    const [players] = await next
    return players as unknown[]
  }
  await change(phone, 'join', id)
  await change(other, 'join', id)
  const changed = await change(phone, 'portrait', 'smile')
  expect(changed[0]).toMatchObject({ seat: 1, face: 'smile' })
  expect(changed[1]).not.toHaveProperty('face')
  const reset = await change(phone, 'portrait', 'standard')
  expect(reset[0]).not.toHaveProperty('face')
  await change(phone, 'portrait', 'smile')
  await change(tv, 'start')
  const paused = await change(other, 'pause')
  expect(paused[0]).toMatchObject({ face: 'smile' })
  now += 14 * 86400000
  await once(connect(randomUUID()).emit('join', id).emit('level', 'adult'), 'rejected')
  expect(await once(connect(owner).emit('create'), 'roster')).toEqual([[]])
})

it('varje nisse får sitt sparade saldo vid återinträde efter ett minispel', async () => {
  await start()
  const owner = randomUUID()
  const tokens = [randomUUID(), randomUUID()]
  const [id] = await once(connect(owner).emit('create'), 'room')
  for (const token of tokens) await once(connect(token).emit('join', id).emit('level', 'adult'), 'roster')
  await server.io.close()

  // Resume a session already awarded two different balances by the game engine.
  const store = localStore(join(directory, 'sessions.sqlite'))
  const session = await store.find({ _id: String(id) }, new Date(now))
  if (!session) throw new Error('Sessionen saknas')
  const players = Object.keys(session.members)
  const game = { ...newGame(), players, coins: { [players[0]]: 3, [players[1]]: 7 } }
  await store.save({ ...session, game, version: session.version + 1 })
  store.close()

  await start()
  expect(await once(connect(owner).emit('create'), 'roster')).toMatchObject([[
    { seat: 1, coins: 3 }, { seat: 2, coins: 7 }
  ]])
  expect(await once(connect(tokens[1]).emit('join', id).emit('level', 'adult'), 'roster')).toMatchObject([[{ seat: 2, coins: 7 }]])
})

it('kräver färska Redo-svar när ett rum hämtas efter processbyte', async () => {
  await start()
  const owner = randomUUID()
  const [id] = await once(connect(owner).emit('create'), 'room')
  for (let i = 0; i < 3; i++) await once(connect(randomUUID()).emit('join', id).emit('level', 'adult'), 'roster')
  await server.io.close()
  const store = localStore(join(directory, 'sessions.sqlite'))
  const session = await store.find({ _id: String(id) }, new Date(now))
  if (!session) throw new Error('Sessionen saknas')
  const players = Object.keys(session.members)
  const game = { ...newGame(), players, phase: 'round-2' as const, ready: [players[0]], overrides: [players[0]] }
  await store.save({ ...session, game, version: session.version + 1 })
  store.close()
  await start()
  expect(await once(connect(owner).emit('create'), 'game')).toMatchObject([{
    preparation: { missing: [1, 2, 3], votes: 0 }
  }])
})

it('förlänger inte rummet när samma standardprofil väljs igen', async () => {
  await start()
  const owner = randomUUID()
  const [id] = await once(connect(owner).emit('create'), 'room')
  const phone = connect(randomUUID())
  await once(phone.emit('join', id).emit('level', 'adult'), 'roster')
  now += 3600000
  phone.emit('portrait', 'standard')
  // An extra create on this occupied socket is rejected after the profile request.
  await once(phone.emit('create'), 'rejected')
  now += 14 * 86400000 - 3600000
  expect(await once(connect(owner).emit('create'), 'room')).not.toEqual([id])
})


// Eget nissenamn går bara i Bara minispel (beslut 2026-12-28). Efter Börja om är lobbyn kvar i det läget.
async function miniLobby(tv: Socket) {
  const menu = once(tv, 'game')
  tv.emit('start', undefined, 'mini')
  expect((await menu)[0]).toMatchObject({ mode: 'mini' })
  const lobby = once(tv, 'game')
  tv.emit('host', 'restart')
  expect((await lobby)[0]).toMatchObject({ phase: 'lobby', mode: 'mini' })
}

// Följer TV:ns senaste lista och väntar på nästa ändring, så att sena meddelanden från tidigare händelser inte förväxlas.
function watch(tv: Socket) {
  let latest = ''
  let current: unknown[] = []
  tv.on('roster', (players: unknown[]) => { current = players; latest = JSON.stringify(players) })
  return async function change(client: Socket, event: string, ...value: unknown[]) {
    const before = latest
    client.emit(event, ...value)
    if (event === 'join') client.emit('level', 'adult')
    for (let i = 0; i < 100 && latest === before; i++) await new Promise(resolve => setTimeout(resolve, 20))
    await new Promise(resolve => setTimeout(resolve, 30))
    return current as { name: string, photo?: string }[]
  }
}

it('spelaren byter namn, och en egen bild når både TV och medspelare', async () => {
  await start()
  const tv = connect(randomUUID())
  const [id] = await once(tv.emit('create'), 'room')
  const phone = connect(randomUUID())
  const other = connect(randomUUID())
  const change = watch(tv)
  await change(phone, 'join', id)
  await change(other, 'join', id)
  await miniLobby(tv)
  const first = (await change(phone, 'nickname', '')).map(p => p.name)
  expect((await change(phone, 'nickname', '')).map(p => p.name)[1]).toBe(first[1])
  expect((await change(phone, 'nickname', '  Pelle  ')).map(p => p.name)[0]).toBe('Pelle')
  expect((await change(phone, 'nickname', '   ')).map(p => p.name)[0]).toMatch(/nisse$/i)
  // Beslut 2026-12-24 (#683, ersätter 2026-12-22): bilden skickas till servern och visas för alla, skild från spelarlistan.
  const photo = 'data:image/jpeg;base64,/9j/4AAQSkZJRg=='
  const sent: unknown[] = []
  for (const client of [tv, other, phone]) client.onAny((...message) => sent.push(message))
  phone.emit('photo', photo)
  const after = await change(phone, 'nickname', 'Pia')
  expect(after[0]).toMatchObject({ name: 'Pia' })
  expect(after[0]).not.toHaveProperty('photo')
  const shown = sent.filter(message => (message as unknown[])[0] === 'photos')
  expect(shown).toEqual([['photos', { 1: photo }], ['photos', { 1: photo }], ['photos', { 1: photo }]])
  expect(JSON.stringify(sent.filter(message => !shown.includes(message)))).not.toContain('data:image')
  // Start och paus ändrar spelfasen men ska lämna spelarlistan oförändrad.
  const started = once(tv, 'game')
  tv.emit('start', undefined, 'mini')
  expect((await started)[0]).toMatchObject({ phase: 'round-2', mode: 'mini' })
  const paused = once(tv, 'game')
  const afterPause = once(tv, 'roster')
  other.emit('pause')
  expect((await paused)[0]).toMatchObject({ paused: true })
  expect((await afterPause)[0]).toMatchObject([expect.objectContaining({ name: 'Pia' }), expect.anything()])
  const ended = once(phone, 'ended')
  tv.emit('end')
  await ended
  const back = connect(randomUUID())
  await once(back.emit('join', id).emit('level', 'adult'), 'rejected')
})

it('två nissar får inte heta samma sak, oavsett stora eller små bokstäver', async () => {
  await start()
  const tv = connect(randomUUID())
  const [id] = await once(tv.emit('create'), 'room')
  const phone = connect(randomUUID())
  const other = connect(randomUUID())
  const change = watch(tv)
  await change(phone, 'join', id)
  await change(other, 'join', id)
  await miniLobby(tv)
  await change(phone, 'nickname', 'Pelle')
  const answer = (client: Socket, name: string) =>
    new Promise<boolean>(resolve => client.emit('nickname', name, resolve))
  expect(await answer(other, 'pelle')).toBe(false)
  expect(await answer(other, ' PELLE ')).toBe(false)
  expect(await answer(other, 'Pelle')).toBe(false)
  const roster = await change(other, 'nickname', 'Kalle')
  expect(roster.map(p => p.name)).toEqual(['Pelle', 'Kalle'])
  expect(await answer(phone, 'Pelle')).toBe(true)
})

// #691, Socket.IO: tiden räknas från senaste aktiviteten, aldrig från skapandet (beslut 2026-12-24).
it('aktivitet förnyar de 14 dagarna även långt efter att spelet skapades', async () => {
  await start()
  const owner = randomUUID()
  const tv = connect(owner)
  const ready = once(tv, 'state')
  const [id] = await once(tv.emit('create'), 'room')
  await ready
  const day = 86400000
  for (let i = 1; i <= 4; i++) {
    now += 10 * day
    await once(tv.emit('ring'), 'state')
  }
  const [remaining] = await once(tv.emit('ring'), 'lifetime')
  expect(remaining).toBe(14 * day)
  await server.io.close()
  now += 13 * day
  await start()
  expect(await once(connect(owner).emit('create'), 'room')).toEqual([id])
  await server.io.close()
  now += day
  await start()
  expect(await once(connect(owner).emit('create'), 'room')).not.toEqual([id])
})

// #204 – följ den sparade omgången via start, serveromstart och återanslutning.
it('låser byns profiler vid spelstart utan att publicera privata egenskaper', async () => {
  await start()
  const owner = randomUUID()
  const token = randomUUID()
  const tv = connect(owner)
  const [id] = await once(tv.emit('create'), 'room')
  await once(connect(token).emit('join', id).emit('level', 'adult'), 'roster')
  await once(connect(randomUUID()).emit('join', id).emit('level', 'adult'), 'roster')
  const intro = new Promise<void>(resolve => tv.on('game', game => {
    if (game.phase === 'intro') resolve()
  }))
  const [players] = await once(tv.emit('start'), 'roster')
  await intro
  expect(JSON.stringify(players)).not.toContain('habitRow')
  await server.io.close()
  async function saved() {
    const store = localStore(join(directory, 'sessions.sqlite'))
    try {
      return (await store.find({ _id: String(id) }, new Date(now)))?.villagers
    } finally {
      store.close()
    }
  }
  const first = await saved()
  expect(first).toHaveLength(30)
  expect(players).toMatchObject(first!.slice(0, 2).map(({ id, name }) => ({ id, name })))
  await start()
  await once(connect(owner).emit('create'), 'roster')
  await once(connect(token).emit('join', id).emit('level', 'adult'), 'roster')
  expect(await saved()).toEqual(first)
})

// #1168 – mysteriet lottas på nytt efter Börja om, så byborna ska följa kropparna som spelarna har då.
it('lottar om byborna efter Börja om, så att en bytt kropp stämmer vid nästa start', async () => {
  await start()
  const owner = randomUUID()
  const tv = connect(owner)
  const [id] = await once(tv.emit('create'), 'room')
  const phone = connect(randomUUID())
  let latest: ElfProfile[] = []
  tv.on('roster', (players: ElfProfile[]) => { latest = players })
  let phase = ''
  tv.on('game', game => { phase = game.phase })
  phone.emit('join', id).emit('level', 'adult')
  connect(randomUUID()).emit('join', id).emit('level', 'adult')
  await expect.poll(() => latest.length).toBe(2)
  tv.emit('start')
  await expect.poll(() => phase).toBe('intro')
  tv.emit('host', 'restart')
  await expect.poll(() => phase).toBe('lobby')
  const bodies = latest.map(player => player.id)
  phone.emit('outfit')
  await expect.poll(() => latest.map(player => player.id)).not.toEqual(bodies)
  tv.emit('start')
  await expect.poll(() => phase).toBe('intro')
  await server.io.close()
  const store = localStore(join(directory, 'sessions.sqlite'))
  const villagers = (await store.find({ _id: String(id) }, new Date(now)))!.villagers!
  store.close()
  expect(villagers.slice(0, 2).map(({ id, name }) => ({ id, name }))).toEqual(latest.map(({ id, name }) => ({ id, name })))
  expect(new Set(villagers.map(villager => villager.id)).size).toBe(30)
  await start()
})

it('tar emot 30 spelare och avvisar den 31:a (2–30 spelare, beslut 2026-12-20)', async () => {
  await start()
  const tv = connect(randomUUID())
  const ready = once(tv, 'roster')
  const [id] = await once(tv.emit('create'), 'room')
  await ready
  for (let count = 1; count <= 30; count++) {
    const player = connect(randomUUID())
    await Promise.all([once(tv, 'roster'), once(player.emit('join', id).emit('level', 'adult'), 'roster')])
  }
  const extra = connect(randomUUID())
  extra.emit('join', id).emit('level', 'adult')
  const update = await Promise.race([
    once(tv, 'roster').then(() => 'roster'),
    new Promise(resolve => setTimeout(() => resolve('ingen'), 300)),
  ])
  expect(update).toBe('ingen')
})

// #449 – fördelarna ligger i det sparade spelet och skickas bara till ägaren.
it('visar ägarens fördelar efter serveromstart och återanslutning, men inte för TV:n eller en annan mobil', async () => {
  await start()
  const [owner, first, second] = [randomUUID(), randomUUID(), randomUUID()]
  const tv = connect(owner)
  const [id] = await once(tv.emit('create'), 'room')
  for (const token of [first, second]) await once(connect(token).emit('join', id).emit('level', 'adult'), 'roster')
  const intro = new Promise<void>(resolve => tv.on('game', game => { if (game.phase === 'intro') resolve() }))
  tv.emit('start')
  await intro
  await server.io.close()

  const advantages = [{ id: 'f1', kind: 'peek' as const, price: 40 }]
  const store = localStore(join(directory, 'sessions.sqlite'))
  const session = (await store.find({ _id: String(id) }, new Date(now)))!
  const player = createHash('sha256').update(id + createHash('sha256').update(first).digest('hex')).digest('hex')
  expect(session.game!.players).toContain(player)
  await store.save({ ...session, version: session.version + 1, game: { ...session.game!, advantages: { [player]: advantages } } })
  store.close()

  await start()
  const views = []
  views.push((await once(connect(owner).emit('create'), 'game'))[0])
  views.push((await once(connect(second).emit('join', id).emit('level', 'adult'), 'game'))[0])
  for (const view of views) expect(view).not.toHaveProperty('advantages')
  for (const attempt of [1, 2]) {
    const phone = connect(first)
    const [view] = await once(phone.emit('join', id).emit('level', 'adult'), 'game')
    expect(view, `anslutning ${attempt}`).toMatchObject({ advantages })
    phone.close()
  }
})
