import { once as nodeOnce } from 'node:events'
import { existsSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import type { AddressInfo } from 'node:net'
import { io, type Socket } from 'socket.io-client'
import { afterEach, expect, it } from 'vitest'
import { allergyRows } from './allergies.js'
import { aboutNissar } from './heard.js'
import { createServer } from './server.js'
import { localStore, type Session } from './store.js'
import { newGame, play, view, WAIT_TIME, type Game } from './engine.js'
import { createMystery } from './mystery.js'
import { sampleCatalogue } from './story-blocks.js'
import { clueManuscript, clueText, confirmations, possibilities, sentence } from './clues.js'
import { NISSE_IDS } from './nisseTexter.js'

// Testgräns (#904): createMystery() för ledtrådarna, och play()/view() för vem som får vad.
const clients: Socket[] = []
let server: ReturnType<typeof createServer> | undefined
afterEach(async () => {
  for (const socket of clients.splice(0)) socket.close()
  await server?.io.close()
  server = undefined
})
const once = (socket: Socket, event: string) => new Promise<unknown[]>(resolve => socket.once(event, (...args) => resolve(args)))
const phase = (socket: Socket, wanted: string) => new Promise<void>(resolve => {
  const listen = (game: { phase: string }) => { if (game.phase === wanted) { socket.off('game', listen); resolve() } }
  socket.on('game', listen)
})
function connect() {
  const { port } = server!.http.address() as AddressInfo
  const socket = io('http://127.0.0.1:' + port, { auth: { token: randomUUID() }, reconnection: false })
  clients.push(socket)
  return socket
}
const names = (count: number) => Array.from({ length: count }, (_, i) => 'p' + i)
const make = (count: number) => {
  const created = createMystery(sampleCatalogue, { tone: 'family', profiles: names(count).map(player => ({ player })) })
  if (!created.ok) throw new Error(created.rule)
  return created.mystery
}
const pack = sampleCatalogue.packs.find(p => p.tone === 'family')!
const choices = { culprit: [...NISSE_IDS], item: pack.items, place: pack.places, motive: pack.motives }

it.each([2, 10, 11, 21, 30])('%i spelare får samma nio ledtrådar i egen ordning, och var och en löser mysteriet först med den sista', count => {
  for (let run = 0; run < 40; run++) {
    const { calls, order, solution } = make(count)
    expect(calls).toHaveLength(9)
    for (const player of names(count)) {
      expect([...order[player]!].sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8])
      expect(order[player]![8]).toBe(8)
      const own = order[player]!.map(index => calls[index]!)
      for (let heard = 0; heard <= 8; heard++) expect(possibilities(choices, own.slice(0, heard).flat())).toBeGreaterThan(1)
      expect(possibilities(choices, own.slice(0, 5).flat())).toBeGreaterThanOrEqual(10)
      expect(possibilities(choices, own.flat())).toBe(1)
    }
    for (const call of calls) {
      expect(call.length).toBeGreaterThan(0)
      for (const clue of call) {
        expect(clue.out.length, clue.id).toBeGreaterThan(0)
        expect(clue.out).not.toContain(solution[clue.field])
        expect(choices[clue.field]).toEqual(expect.arrayContaining(clue.out))
      }
    }
  }
})

it('inget samtal blir för långt för en liten mobil', () => {
  for (let run = 0; run < 500; run++) {
    for (const call of make(2).calls) expect(clueText(call).length).toBeLessThanOrEqual(220)
  }
})

it('ordningen skiljer sig mellan spelarna', () => {
  const { order } = make(30)
  expect(new Set(Object.values(order).map(String)).size).toBeGreaterThan(10)
})

it('föremålen är de åtta godkända', () => {
  expect(pack.items).toEqual(['lykta', 'bjällra', 'nyckel', 'pepparkaksform', 'rött band', 'vante', 'filt', 'strumpa'])
})

it('varje mening som kan förekomma har ett inspelat klipp', () => {
  const manuscript = clueManuscript()
  for (let run = 0; run < 300; run++) {
    const mystery = make(2)
    for (const clue of [...mystery.calls.flat(), ...confirmations(mystery)]) {
      expect(manuscript[`ledtrad-${clue.id}`], clue.id).toBe(sentence(clue.id))
    }
  }
  for (const clip of Object.keys(manuscript)) {
    expect(existsSync(new URL(`../../web/public/audio/${clip}.mp3`, import.meta.url)), clip).toBe(true)
  }
})

// Spelmotorn.
const at = (now: number, online: string[]) => ({ now, online })
const skip = (game: Game) => play(game, { type: 'host', action: 'skip' }, at(1000, game.players))!
const redo = (game: Game) => game.players.reduce((g, player) => play(g, { type: 'ready', phase: g.phase, player }, at(1000, g.players))!, game)

// Fram till fönstret efter minispelet på plats 2.
function window(count = 3): Game {
  let game = play(newGame(), { type: 'start', players: names(count) })!
  game = play(game, { type: 'host', action: 'introdone' }, at(1000, game.players))!
  game = redo(skip(skip(skip(game))))
  return skip(skip(skip(game)))
}
const later = 1000 + WAIT_TIME
const tip = (game: Game, player: string) => view(game, player, later).tip
const heard = (game: Game, player: string) => view(game, player, later).clues ?? []
const hangup = (game: Game, player: string) => play(game, { type: 'tipheard', player, id: tip(game, player)!.id }, at(later, game.players))!

it('det anonyma samtalet ger spelarens egen ledtråd ur mysteriet, och den sparas först när man lagt på', () => {
  let game = window()
  const own = game.mystery!.calls[game.mystery!.order.p0![0]!]!
  const call = tip(game, 'p0')!
  expect(call.message).toBe(['Psst … jag har hört något.', ...own.map(clue => sentence(clue.id))].join(' '))
  expect(call.clip.split('+')).toEqual(['ledtrad-psst', ...own.map(clue => `ledtrad-${clue.id}`)])
  expect(heard(game, 'p0')).toEqual([])
  game = hangup(game, 'p0')
  const [first] = heard(game, 'p0')
  expect(first!.text).toBe(own.map(clue => sentence(clue.id)).join(' '))
  for (const clue of own) expect(first!.out[clue.field]).toEqual(expect.arrayContaining(clue.out))
  // Bara mottagaren får ledtråden, aldrig TV:n.
  expect(heard(game, 'p1')).toEqual([])
  expect(view(game, 'p1', later)).not.toHaveProperty('clues')
  expect(view(game, undefined, later).clues).toBeUndefined()
  for (const clue of own) expect(JSON.stringify(view(game, undefined, later))).not.toContain(sentence(clue.id))
})

it('ett köpt samtal ger en ledtråd i förväg, aldrig den sista, och når högst två av tio', () => {
  let game: Game = { ...window(10), coins: Object.fromEntries(names(10).map(player => [player, 100])) }
  for (const player of game.players) game = play(game, { type: 'call', player, villager: 'N05' }, at(later, game.players))!
  const sold = game.players.map(player => game.calls![player]!.clue!)
  for (const [index, ref] of sold.entries()) {
    expect(ref).not.toBe(8)
    if (typeof ref === 'number') {
      expect(ref).not.toBe(game.mystery!.order['p' + index]![0])
      expect(sold.filter(other => other === ref).length).toBeLessThanOrEqual(2)
    }
  }
  const active = view(game, 'p0', later).call!.active!
  expect(active.clip.startsWith('ledtrad-psst+ledtrad-')).toBe(true)
  expect(active.clue).not.toContain('Provledtråd')
  // Efter påläggningen ligger den bland köparens ledtrådar.
  game = play(game, { type: 'hangup', player: 'p0' }, at(later, game.players))!
  expect(heard(game, 'p0')).toHaveLength(1)
})

it('finns inget nytt att sälja bekräftar samtalet något redan uteslutet', () => {
  let game = window(2)
  const past = Array.from({ length: 8 }, () => ({ player: 'p0', phase: 'round-2' as const, rings: 1, text: 0, answered: true as const }))
  game = { ...game, tips: past, coins: { p0: 100, p1: 0 } }
  game = play(game, { type: 'call', player: 'p0', villager: 'N05' }, at(later, game.players))!
  const ref = game.calls!.p0!.clue as string
  expect(ref).toMatch(/^fri-N\d\d$/)
  expect(ref.slice(4)).not.toBe(game.mystery!.solution.culprit)
})

it('en ledtråd som inte hunnit höras ringer i finalen, före gissningen', () => {
  let game = window(2)
  while (game.phase !== 'final') {
    game = skip(game)
    if (game.phase === 'final') break
    game = game.players.reduce((g, player) => play(g, { type: 'done', player }, at(later, g.players)) ?? g, game)
    game = play(game, { type: 'next', player: 'p0' }, at(later, game.players)) ?? game
    if (game.ready) game = skip(skip(skip(redo(game))))
  }
  expect(tip(game, 'p0')).toBeDefined()
  while (tip(game, 'p0')) game = hangup(game, 'p0')
  expect(heard(game, 'p0')).toHaveLength(9)
})

// #1148: den skyldige går att sålla på allergi, efter årets lottning.
const allergies = () => Object.fromEntries(NISSE_IDS.map((id, i) => [id, allergyRows()[i]]))
const allergic = (lottery = allergies()) => {
  const created = createMystery(sampleCatalogue, { tone: 'family', profiles: [{ player: 'a' }, { player: 'b' }], allergies: lottery })
  if (!created.ok) throw new Error(created.rule)
  return created.mystery
}

it('allergiledtrådarna stämmer med den skyldiges allergi, och lösningen är fortfarande entydig först till sist', () => {
  const lottery = allergies()
  let used = 0
  for (let run = 0; run < 200; run++) {
    const { calls, solution } = allergic(lottery)
    expect(possibilities(choices, calls.slice(0, 8).flat())).toBeGreaterThan(1)
    expect(possibilities(choices, calls.flat())).toBe(1)
    for (const clue of calls.flat().filter(clue => clue.id.includes('allergi'))) {
      used++
      expect(clue.out).not.toContain(solution.culprit)
      expect(sentence(clue.id)).toMatch(/^Den skyldige/)
      // Alla med samma allergi går samma väg.
      expect(new Set(clue.out.map(id => clue.out.includes(id))).size).toBe(1)
      for (const id of NISSE_IDS) {
        const same = NISSE_IDS.filter(other => lottery[other] === lottery[id])
        expect(same.every(other => clue.out.includes(other) === clue.out.includes(id))).toBe(true)
      }
    }
  }
  expect(used).toBeGreaterThan(20)
})

it('en hörd allergiledtråd skriver upp i spelboken vilka som har allergin', () => {
  const villagers = NISSE_IDS.map((id, i) => ({ id, allergy: allergyRows()[i] }))
  const lottery = Object.fromEntries(villagers.map(v => [v.id, v.allergy]))
  let game = window(2)
  let mystery = allergic(lottery)
  const has = () => mystery.calls.findIndex(call => call.some(clue => clue.id.includes('allergi')))
  while (has() < 0 || has() > 4) mystery = allergic(lottery)
  const id = mystery.calls[has()]!.find(clue => clue.id.includes('allergi'))!.id
  game = { ...game, mystery: { ...mystery, order: { p0: mystery.order.a!, p1: mystery.order.b! } } }
  expect(aboutNissar(game, 'p0', villagers)).toEqual({})
  game = { ...game, tips: [{ player: 'p0', phase: 'round-2', rings: 1, text: mystery.order.a!.indexOf(has()), answered: true }] }
  const told = aboutNissar(game, 'p0', villagers)
  const value = id.split('allergi-')[1]!
  const expected = villagers.filter(v => value === 'ingen' ? v.allergy : v.allergy === value).map(v => v.id)
  expect(Object.keys(told).sort()).toEqual(expected.sort())
  for (const entries of Object.values(told)) expect(entries[0]!.text).toMatch(/^Tål inte /)
  expect(aboutNissar(game, 'p1', villagers)).toEqual({})
})

it('servern lottar allergierna före mysteriet, så att ledtrådarna stämmer med bybornas', async () => {
  let saved: Session | undefined
  const store = localStore(':memory:')
  server = createServer({ ...store, find: store.find.bind(store), save: async session => { saved = session; await store.save(session) },
    countFailures: store.countFailures.bind(store), recordFailure: store.recordFailure.bind(store), purge: store.purge.bind(store), close: store.close.bind(store) })
  server.http.listen(0, '127.0.0.1')
  await nodeOnce(server.http, 'listening')
  const tv = connect()
  const [id] = await once(tv.emit('create'), 'room')
  for (const phone of [connect(), connect()]) await once(phone.emit('join', id).emit('level', 'adult'), 'roster')
  let found = 0
  for (let run = 0; run < 20 && !found; run++) {
    const started = phase(tv, 'intro')
    tv.emit('start')
    await started
    const { villagers, game } = saved!
    for (const clue of game!.mystery!.calls.flat().filter(clue => clue.id.includes('allergi'))) {
      found++
      const culprit = villagers!.find(v => v.id === game!.mystery!.solution.culprit)!.allergy ?? 'ingen'
      const [negated, value] = [clue.id.startsWith('inte-'), clue.id.split('allergi-')[1]]
      expect(culprit === value).toBe(!negated)
    }
    if (!found) {
      const reset = phase(tv, 'lobby')
      tv.emit('host', 'restart')
      await reset
    }
  }
  expect(found).toBeGreaterThan(0)
})
