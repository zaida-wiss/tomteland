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
import { clueManuscript, clueText, possibilities, sentence, type Clue } from './clues.js'
import { clueForSale, heardSentences } from './clueDeal.js'
import { LEVELS, storyAllergies } from './egenheter.js'
import { NISSAR } from './nisseTexter.js'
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

// En spelares nio samtal, i den ordning de ringer. Varje samtal är en eller flera meningar.
type Mystery = ReturnType<typeof make>
const own = (mystery: Mystery, player: string): Clue[][] =>
  mystery.order[player]!.map(index => mystery.calls[index]!.map(id => mystery.clues[id]!))

// Ägaren 2026-12-31 (#1328): en kort ledtråd per samtal. De fria behöver inte räcka, resten köps.
it.each([2, 10, 11, 21, 30])('%i spelare får nio egna samtal med en sann ledtråd var, som inte ensamma löser mysteriet', count => {
  for (let run = 0; run < 20; run++) {
    const mystery = make(count)
    for (const player of names(count)) {
      const calls = own(mystery, player)
      expect(new Set(mystery.order[player]).size).toBe(9)
      expect(calls.map(call => call.length)).toEqual(Array(9).fill(1))
      expect(possibilities(choices, calls.slice(0, 5).flat())).toBeGreaterThanOrEqual(10)
      expect(possibilities(choices, calls.flat())).toBeGreaterThan(1)
      for (const clue of calls.flat()) {
        expect(clue.out.length, clue.id).toBeGreaterThan(0)
        expect(clue.out).not.toContain(mystery.solution[clue.field])
        expect(choices[clue.field]).toEqual(expect.arrayContaining(clue.out))
      }
    }
    // Delar alla med sig av alla sina fria samtal står ändå flera lösningar kvar.
    const shared = names(count).flatMap(player => own(mystery, player).flat())
    expect(possibilities(choices, shared)).toBeGreaterThan(1)
  }
})

// Ägaren 2026-12-31 (#1328): ”Alla ledtrådar som behövs ska gå att köpa.” Testgräns: play() och clueForSale().
it.each(['före', 'efter'])('en ensam spelare löser alla fyra genom att köpa samtal %s de fria, i varje mysterium', when => {
  for (const story of sampleCatalogue.packs) {
    const created = createMystery({ ...sampleCatalogue, packs: [story] }, { tone: story.tone, profiles: names(2).map(player => ({ player })) })
    if (!created.ok) throw new Error(created.rule)
    const mystery = created.mystery
    const values = { culprit: [...NISSE_IDS], item: story.items, place: story.places, motive: story.motives }
    const free = Array.from({ length: 9 }, (_, text) => ({ player: 'p0', phase: 'round-2' as const, rings: 1, text, answered: true as const }))
    let game: Game = { ...newGame(), players: names(2), mystery, phase: 'round-3', tips: when === 'efter' ? free : [],
      coins: { p0: 5000 }, wait: { after: true, deadline: 100_000 } }
    let bought = 0
    while (clueForSale(game, 'p0') !== undefined) {
      game = play(game, { type: 'call', player: 'p0', villager: 'N05' }, at(1000, game.players))!
      game = play(game, { type: 'hangup', player: 'p0' }, at(1000, game.players))!
      expect(++bought, story.story).toBeLessThanOrEqual(60)
    }
    game = { ...game, tips: free }
    const told = heardSentences(game, 'p0')
    expect(possibilities(values, told), story.story).toBe(1)
    expect(new Set(told.map(clue => clue.id)).size, story.story).toBe(told.length)
  }
})

it('spelarna får olika ledtrådar', () => {
  for (let run = 0; run < 20; run++) {
    const mystery = make(10)
    for (let call = 0; call < 9; call++) {
      expect(new Set(names(10).map(player => String(mystery.calls[mystery.order[player]![call]!]))).size).toBeGreaterThan(2)
    }
  }
})

// "Varje samtal måste avslöja någonting": varje mening utesluter något som ingen annan av ens egna meningar
// utesluter, så den är ny i vilken ordning samtalen än hörs.
it('varje mening sållar bort något nytt, i alla mysterier', () => {
  for (const story of sampleCatalogue.packs.filter(p => p.tone === 'family')) {
    const created = createMystery({ ...sampleCatalogue, packs: [story] }, { tone: 'family', profiles: names(3).map(player => ({ player })) })
    if (!created.ok) throw new Error(created.rule)
    for (const player of names(3)) {
      const all = own(created.mystery, player).flat()
      for (const clue of all) {
        const others = new Set(all.filter(c => c !== clue && c.field === clue.field).flatMap(c => c.out))
        expect(clue.out.some(value => !others.has(value)), clue.id).toBe(true)
      }
    }
  }
})

it('säger aldrig rakt ut att en nisse är skyldig eller oskyldig', () => {
  for (const [id, text] of Object.entries(clueManuscript())) {
    for (const { namn } of Object.values(NISSAR)) {
      expect(text, id).not.toMatch(new RegExp(`(?<![\\p{L}])(var inte|det var|är) ${namn}(?![\\p{L}])`, 'u'))
    }
  }
  for (let run = 0; run < 50; run++) {
    for (const clue of Object.values(make(4).clues).filter(c => c.field === 'culprit')) {
      expect(sentence(clue.id), clue.id).toMatch(/den skyldige/i)
    }
  }
})

it('några ledtrådar säger varifrån uppgiften kommer', () => {
  const sourced = Object.values(clueManuscript()).filter(text => /Jag såg|Jag hörde|har (själv )?(sagt|berättat)/.test(text))
  expect(sourced.length).toBeGreaterThanOrEqual(4)
})

// #1270: egenheter delade med hälften, en fjärdedel, en åttondel och en helt egen.
// Ägaren 2026-12-30: ”Ja, de ska vara fasta för varje mysterium.”
it('varje nisse har egenheter i fyra nivåer, fasta för varje mysterium och olika mellan dem', () => {
  const seen = new Set<string>()
  const stories = sampleCatalogue.packs.filter(p => p.tone === 'family' && p.answer)
  for (const story of stories) {
    const create = () => {
      const created = createMystery({ ...sampleCatalogue, packs: [story] }, { tone: 'family', profiles: names(2).map(player => ({ player })) })
      if (!created.ok) throw new Error(created.rule)
      return created.mystery
    }
    const { egenheter } = create()
    expect(create().egenheter, story.story).toEqual(egenheter)
    seen.add(JSON.stringify(egenheter))
    const sizes = LEVELS.map((level, i) => level.texts.map((_, group) => NISSE_IDS.filter(id => egenheter![id]![i] === group).length))
    expect(sizes[0]).toEqual([15, 15])
    expect([...sizes[1]!].sort()).toEqual([7, 7, 8, 8])
    expect([...sizes[2]!].sort()).toEqual([3, 3, 4, 4, 4, 4, 4, 4])
    expect(sizes[3]).toEqual(Array(30).fill(1))
  }
  expect(seen.size).toBe(stories.length)
})

// Allergierna hör också till egenheterna, och får inte säga emot förklaringen.
it('allergierna är fasta för varje mysterium, i samma fördelning, utan att säga emot förklaringen', () => {
  const stories = sampleCatalogue.packs.flatMap(p => p.tone === 'family' && p.answer ? [{ story: p.story, culprit: p.answer.culprit }] : [])
  const forbidden: Record<string, string> = { disappearance: 'palsdjur', grot: 'palsdjur', julkulor: 'gran', guldpapper: 'glitter' }
  for (const { story, culprit } of stories) {
    const allergies = storyAllergies(story)
    expect(storyAllergies(story)).toEqual(allergies)
    expect(Object.values(allergies).map(String).sort(), story).toEqual(NISSE_IDS.map((_, i) => String(allergyRows()[i])).sort())
    if (forbidden[story]) expect(allergies[culprit], story).not.toBe(forbidden[story])
  }
  expect(new Set(stories.map(({ story }) => JSON.stringify(storyAllergies(story)))).size).toBe(stories.length)
})

it('egenheterna är huvudvägen till den skyldige, och varje samtal sållar bara en del', () => {
  for (let run = 0; run < 100; run++) {
    const mystery = make(2)
    const culprit = own(mystery, 'p0').flat().filter(clue => clue.field === 'culprit')
    expect(culprit.filter(clue => clue.id.includes('egen-')).length).toBeGreaterThanOrEqual(3)
    for (const call of own(mystery, 'p0')) expect(possibilities(choices, call)).toBeGreaterThan(30 * 8 * 10 * 10 / 60)
  }
})

// Ägaren 2026-12-30 (#1266): en stor bank, så att köpta samtal ger annat än de egna, och ingen får alla.
const told = (mystery: Mystery, player: string) => own(mystery, player).flat().map(clue => clue.id)

it('varje mysterium har en stor bank av sanna meningar, och ingen spelare får mer än drygt hälften', () => {
  for (const story of sampleCatalogue.packs.filter(p => p.tone === 'family' && p.answer)) {
    const created = createMystery({ ...sampleCatalogue, packs: [story] }, { tone: 'family', profiles: names(30).map(player => ({ player })) })
    if (!created.ok) throw new Error(created.rule)
    const { bank, clues, solution } = created.mystery
    expect(new Set(bank).size, story.story).toBe(bank!.length)
    expect(bank!.length, story.story).toBeGreaterThanOrEqual(70)
    for (const id of bank!) expect(clues[id]!.out, id).not.toContain(solution[clues[id]!.field])
    for (const player of names(30)) expect(new Set(told(created.mystery, player)).size).toBeLessThan(bank!.length * 0.6)
  }
})

// Ägaren 2026-12-31 (#1328): ingen gräns för hur många som köper samma ledtråd, men aldrig samma två gånger.
it.each([2, 30])('%i spelare kan alla köpa sig till lösningen, och samma ledtråd säljs till hur många som helst', count => {
  const mystery = make(count)
  let game = { ...newGame(), players: names(count), mystery } as Game
  for (const player of names(count)) {
    for (let ref = clueForSale(game, player); ref !== undefined; ref = clueForSale(game, player)) {
      expect([...told(mystery, player), ...game.bought?.[player] ?? []]).not.toContain(ref)
      game = { ...game, bought: { ...game.bought, [player]: [...game.bought?.[player] ?? [], ref] } }
    }
    const bought = game.bought![player]!.map(ref => mystery.clues[ref as string]!)
    expect(possibilities(choices, [...bought, ...own(mystery, player).flat()]), player).toBe(1)
  }
  const holders = (id: string) => Object.values(game.bought!).filter(refs => refs.includes(id)).length
  expect(Math.max(...mystery.bank!.map(holders))).toBeGreaterThan(count <= 10 ? 1 : 6)
})

it('inget samtal blir för långt för en liten mobil', () => {
  for (let run = 0; run < 500; run++) {
    const mystery = make(2)
    for (const call of own(mystery, 'p0')) expect(clueText(call).length).toBeLessThanOrEqual(220)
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
    for (const clue of Object.values(mystery.clues)) {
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
  const mystery = game.mystery!
  const own = mystery.calls[mystery.order.p0![0]!]!.map(id => mystery.clues[id]!)
  const call = tip(game, 'p0')!
  expect(call.message).toBe(['Psst … jag har hört något.', ...own.map(clue => sentence(clue.id))].join(' '))
  expect(call.clip.split('+')).toEqual(['ledtrad-psst', ...own.map(clue => `ledtrad-${clue.id}`)])
  expect(heard(game, 'p0')).toEqual([])
  game = hangup(game, 'p0')
  const [first] = heard(game, 'p0')
  expect(first!.text).toBe(own.map(clue => sentence(clue.id)).join(' '))
  for (const clue of own) expect(first!.out[clue.field]).toEqual(expect.arrayContaining(clue.out))
  // #1229: ledtråden går att spela upp igen efter att man har lagt på, med samma klipp som i samtalet.
  expect(first!.clip).toBe(call.clip)
  // Bara mottagaren får ledtråden, aldrig TV:n.
  expect(heard(game, 'p1')).toEqual([])
  expect(view(game, 'p1', later)).not.toHaveProperty('clues')
  expect(view(game, undefined, later).clues).toBeUndefined()
  for (const clue of own) expect(JSON.stringify(view(game, undefined, later))).not.toContain(sentence(clue.id))
})

it('ett köpt samtal ger en ny ledtråd i förväg', () => {
  let game: Game = { ...window(10), coins: Object.fromEntries(names(10).map(player => [player, 100])) }
  for (const player of game.players) game = play(game, { type: 'call', player, villager: 'N05' }, at(later, game.players))!
  const sold = game.players.map(player => game.calls![player]!.clue!)
  for (const ref of sold) expect(typeof ref).toBe('string')
  const active = view(game, 'p0', later).call!.active!
  expect(active.clip.startsWith('ledtrad-psst+ledtrad-')).toBe(true)
  expect(active.clue).not.toContain('Provledtråd')
  // Efter påläggningen ligger den bland köparens ledtrådar.
  game = play(game, { type: 'hangup', player: 'p0' }, at(later, game.players))!
  expect(heard(game, 'p0')).toHaveLength(1)
})

// Ersätter bekräftelsen av något redan uteslutet: varje samtal ska avslöja något (ägaren 2026-12-30).
it('finns inget nytt att berätta går samtalet inte att köpa, och inga pengar dras', () => {
  let game = window(2)
  const past = Array.from({ length: 9 }, () => ({ player: 'p0', phase: 'round-2' as const, rings: 1, text: 0, answered: true as const }))
  // Allt som går att köpa i banken är redan köpt (#1266).
  game = { ...game, tips: past, coins: { p0: 100, p1: 0 }, bought: { p0: game.mystery!.bank! } }
  expect(view(game, 'p0', later).call!.open).toBe(false)
  expect(play(game, { type: 'call', player: 'p0', villager: 'N05' }, at(later, game.players))).toBeUndefined()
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

it('allergiledtrådarna stämmer med den skyldiges allergi, och de fria samtalen löser inte mysteriet', () => {
  const lottery = allergies()
  let used = 0
  for (let run = 0; run < 200; run++) {
    const mystery = allergic(lottery)
    const { solution } = mystery
    const calls = own(mystery as Mystery, 'a')
    expect(possibilities(choices, calls.flat())).toBeGreaterThan(1)
    for (const clue of Object.values(mystery.clues).filter(clue => clue.id.includes('allergi'))) {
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
  const position = () => own(mystery as Mystery, 'a').findIndex(call => call.some(clue => clue.id.includes('allergi')))
  while (position() < 0) mystery = allergic(lottery)
  const heardAt = position()
  const id = own(mystery as Mystery, 'a')[heardAt]!.find(clue => clue.id.includes('allergi'))!.id
  game = { ...game, mystery: { ...mystery, order: { p0: mystery.order.a!, p1: mystery.order.b! } } }
  expect(aboutNissar(game, 'p0', villagers)).toEqual({})
  game = { ...game, tips: [{ player: 'p0', phase: 'round-2', rings: 1, text: heardAt, answered: true }] }
  const told = aboutNissar(game, 'p0', villagers)
  const value = id.split('allergi-')[1]!
  const expected = villagers.filter(v => value === 'ingen' ? v.allergy : v.allergy === value).map(v => v.id)
  const withAllergy = Object.entries(told).filter(([, entries]) => entries.some(entry => entry.text.startsWith('Tål inte '))).map(([nisse]) => nisse)
  expect(withAllergy.sort()).toEqual(expected.sort())
  expect(aboutNissar(game, 'p1', villagers)).toEqual({})
})

it('servern ger byborna mysteriets fasta allergier, så att ledtrådarna stämmer med dem', async () => {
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
    tv.emit('start', undefined, undefined, 'grot')
    await started
    const { villagers, game } = saved!
    expect(Object.fromEntries(villagers!.map(v => [v.id, v.allergy]))).toEqual(storyAllergies('grot'))
    for (const clue of Object.values(game!.mystery!.clues).filter(clue => clue.id.includes('allergi'))) {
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

it('en hörd ledtråd om en egenhet skriver upp i spelboken vilka som har den', () => {
  let game = window(2)
  const mystery = game.mystery!
  const position = own(mystery, 'p0').findIndex(call => call.some(clue => clue.id.includes('egen-')))
  game = { ...game, tips: [{ player: 'p0', phase: 'round-2', rings: 1, text: position, answered: true }] }
  const told = aboutNissar(game, 'p0', [])
  for (const clue of own(mystery, 'p0')[position]!.filter(c => c.id.includes('egen-'))) {
    const [, level, group] = clue.id.match(/egen-(\w+)-(\d+)$/)!
    const i = LEVELS.findIndex(l => l.id === level)
    for (const id of NISSE_IDS) {
      const listed = told[id]?.some(entry => entry.text === LEVELS[i]!.texts[Number(group)]!.about) ?? false
      expect(listed, id).toBe(mystery.egenheter![id]![i] === Number(group))
    }
  }
  expect(aboutNissar(game, 'p1', [])).toEqual({})
})
