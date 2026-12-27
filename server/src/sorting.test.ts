import { expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { sortingCloses, startSorting } from './sorting.js'

// Testgräns (#518, #519, #520, #521): spelmotorns play() och view() med styrd klocka. Förberedelse från 1000, nedräkning från 61000, start vid 71000.
const players = ['a', 'b', 'c']
const five = ['a', 'b', 'c', 'd', 'e']
const COUNTDOWN_AT = 61000
const START = 71000
const LIMIT = START + 360000
const at = (now: number, online = players) => ({ now, online })
const run = (game: Game, command: Command, now: number, online = players) => {
  const next = play(game, command, at(now, online))
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
const stop = (game: Game, player: string, now: number) => run(game, { type: 'stop', player }, now)

function beginWith(names: string[], draw?: (size: number) => number) {
  let game = play(newGame(), { type: 'start', players: names })!
  game = run(game, { type: 'host', action: 'introdone' }, 0, names)
  game = run(game, { type: 'host', action: 'skip' }, 0, names)
  game = run(game, { type: 'host', action: 'skip' }, 0, names)
  game = run(game, { type: 'host', action: 'skip' }, 0, names)
  return startSorting(game, { now: 1000, online: names, draw })!
}
const begin = () => beginWith(players)
const running = () => run(begin(), { type: 'timeout' }, START)

it('förbereder i en minut, räknar sedan ner från tio, och ingen kan stoppa innan klockan går', () => {
  const game = begin()
  expect(view(game, undefined, 1000).sorting).toMatchObject({ stage: 'preparation', remaining: 60000, materials: { bowls: 6 } })
  expect(view(game, undefined, COUNTDOWN_AT).sorting).toMatchObject({ stage: 'countdown', remaining: 10000 })
  expect(play(game, { type: 'stop', player: 'a' }, at(START - 1))).toBeUndefined()
  expect(play(game, { type: 'timeout' }, at(COUNTDOWN_AT - 1))).toBeUndefined()
  expect(play(run(game, { type: 'timeout' }, COUNTDOWN_AT), { type: 'timeout' }, at(START - 1))).toBeUndefined()
  expect(view(running(), undefined, START).sorting).toMatchObject({ stage: 'running', clock: 0, size: 3 })
})

it('TV:n ser allas tider och mobilen bara den egna', () => {
  const game = stop(running(), 'c', 100000)
  expect(view(game, undefined, 100000).sorting).toMatchObject({ stage: 'running', clock: 29000 })
  expect(view(game, undefined, 100000).sorting?.times).toEqual([{ seat: 3, stopped: true, ms: 29000 }, { seat: 1 }, { seat: 2 }])
  expect(view(game, 'a', 100000).sorting?.me).toEqual({ stopped: false, ms: 29000 })
  expect(view(game, 'c', 100000).sorting?.me).toEqual({ stopped: true, ms: 29000 })
})

it('en spelares stopp ändrar bara den egna tiden, och en annan spelares vy innehåller den inte', () => {
  const game = stop(running(), 'a', 100000)
  expect(view(game, 'b', 100000).sorting?.me).toEqual({ stopped: false, ms: 29000 })
  expect(JSON.stringify(view(game, 'b', 100000))).not.toContain('"stopped":true')
  expect(view(game, undefined, 100000).sorting?.times?.[0]).toEqual({ seat: 1, stopped: true, ms: 29000 })
})

it('varje deltagare kan bara stoppa en gång, och obehöriga stopp avvisas', () => {
  const game = stop(running(), 'a', 100000)
  expect(play(game, { type: 'stop', player: 'a' }, at(101000))).toBeUndefined()
  expect(play(game, { type: 'stop', player: 'okänd' }, at(101000))).toBeUndefined()
})

it('skickar ingen tid till någon skärm medan klockan går', () => {
  const game = stop(running(), 'b', 91234)
  expect(view(game, undefined, 91234).sorting?.times?.[0]).toEqual({ seat: 2, stopped: true, ms: 20234 })
  expect(view(game, 'a', 91234).sorting?.me).toEqual({ stopped: false, ms: 20234 })
})

it('klockan fortsätter för alla när en mobil tappar nätet, och den som kommer tillbaka kan stoppa', () => {
  let game = running()
  game = run(game, { type: 'stop', player: 'a' }, 100000, ['a', 'c'])
  game = run(game, { type: 'stop', player: 'c' }, 110000, ['a', 'c'])
  expect(view(game, undefined, 110000).sorting?.stage).toBe('running')
  expect(view(stop(game, 'b', 200000), 'b', 200000).sorting?.me).toEqual({ stopped: true, ms: 129000, amount: 30 })
})

it('stoppar den som är kvar efter sex minuter, och räknar den som ”Inte klar”', () => {
  const game = stop(running(), 'b', 100000)
  expect(play(game, { type: 'timeout' }, at(LIMIT - 1))).toBeUndefined()
  for (const command of [{ type: 'timeout' }, { type: 'stop', player: 'c' }] as const) {
    const ended = run(game, command, LIMIT + 100)
    expect(view(ended, undefined, LIMIT).sorting).toMatchObject({ stage: 'done', times: [{ seat: 2, stopped: true, ms: 29000, amount: 150 }, { seat: 1, missed: true, amount: 0 }, { seat: 3, missed: true, amount: 0 }] })
    expect(view(ended, 'a').sorting?.me).toMatchObject({ stopped: false, missed: true, amount: 0 })
    expect(view(ended, 'b').sorting?.me).toEqual({ stopped: true, ms: 29000, amount: 150 })
  }
})

it('TV:n sorterar listan när någon stoppar, snabbast först, och den som inte blev klar visas sist', () => {
  let game = stop(running(), 'c', 100000)
  game = stop(game, 'a', 140000)
  expect(view(game, undefined, 140000).sorting?.times).toEqual([
    { seat: 3, stopped: true, ms: 29000 }, { seat: 1, stopped: true, ms: 69000 }, { seat: 2 }])
})

it('delar ut potten, 50 tomtepengar per deltagare, efter placering och en gång', () => {
  let game = stop(running(), 'a', 100000)
  game = stop(game, 'b', 110000)
  game = run(game, { type: 'timeout' }, LIMIT)
  // Tre deltagare ger 150. Två klara delar hela potten, 90 och 60. Den tredje får 0.
  expect(game.coins).toEqual({ a: 90, b: 60 })
  expect((play(game, { type: 'timeout' }, at(LIMIT + 1000)) ?? game).coins).toEqual({ a: 90, b: 60 })
})

it('ingen blir klar: ingen får några tomtepengar', () => {
  const ended = run(running(), { type: 'timeout' }, LIMIT)
  expect(ended.coins ?? {}).toEqual({})
  expect(view(ended, undefined, LIMIT).sorting?.times?.every(time => time.missed && time.amount === 0)).toBe(true)
})

it('att hoppa över betalar inte ut något', () => {
  const ended = run(stop(running(), 'a', 100000), { type: 'host', action: 'skip' }, 100500)
  expect(view(ended, undefined, 100500).sorting?.stage).toBe('done')
  expect(ended.coins ?? {}).toEqual({})
})

it('ballongtävlingen delar inte ut tomtepengar', () => {
  let game = play(newGame(), { type: 'start', players })!
  game = run(game, { type: 'host', action: 'introdone' }, 0)
  game = run(game, { type: 'host', action: 'skip' }, 0)
  game = run(game, { type: 'host', action: 'skip' }, 0)
  game = run(game, { type: 'host', action: 'skip' }, 0)
  game = startSorting(game, at(1000), 'balloons')!
  game = run(run(game, { type: 'timeout' }, START), { type: 'timeout' }, LIMIT)
  expect(game.coins ?? {}).toEqual({})
})

it('materiallistan räknas efter hur många som tävlar samtidigt, två skålar per person', () => {
  expect(view(beginWith(five), undefined, 1000).sorting?.materials).toEqual({ bowls: 10 })
  expect(view(beginWith(['a', 'b']), undefined, 1000).sorting?.materials).toEqual({ bowls: 4 })
})

it('är klart när alla har stoppat eller lämnat, och sedan gäller fönstret efteråt', () => {
  let game = stop(stop(running(), 'a', 100000), 'b', 110000)
  game = run(game, { type: 'leave', player: 'c' }, 120000)
  expect(view(game, undefined, 120000)).toMatchObject({ summary: 'outcome', sorting: { stage: 'done' } })
  // Förbi utfallet och resultatlistan (#760). Listan har ingen egen sorting-vy.
  game = run(game, { type: 'host', action: 'skip' }, 120000)
  game = run(game, { type: 'host', action: 'skip' }, 120000)
  expect(view(game, undefined, 120000)).toMatchObject({ wait: { after: true, remaining: 180000 } })
  game = run(game, { type: 'host', action: 'skip' }, 130000)
  for (const player of ['a', 'b']) game = run(game, { type: 'done', player }, 130000)
  game = run(game, { type: 'next', player: 'a' }, 130000)
  expect(game.phase).toBe('round-3')
  expect(view(game, undefined, 130000)).not.toHaveProperty('sorting')
})

it('den som lämnar försvinner ur listan', () => {
  const game = run(stop(running(), 'a', 100000), { type: 'leave', player: 'a' }, 110000)
  expect(view(game, undefined, 110000).sorting?.times).toEqual([{ seat: 2 }, { seat: 3 }])
})

it('går inte att pausa eller lämna platsen medan klockan går, men TV:n kan hoppa över', () => {
  const game = running()
  for (const command of [{ type: 'pause', player: 'a' }, { type: 'host', action: 'pause' }, { type: 'done', player: 'a' },
    { type: 'next', player: 'a' }] as const) expect(play(game, command, at(50000)), JSON.stringify(command)).toBeUndefined()
  expect(view(run(game, { type: 'host', action: 'skip' }, 50000), undefined, 50000).sorting?.stage).toBe('done')
})

it('TV:n kan stoppa tiden för just en spelare vars mobil inte går att använda', () => {
  const game = run(running(), { type: 'host', action: 'stop', seat: 2 }, 100000, ['a', 'c'])
  expect(view(game, undefined, 100000).sorting?.times).toEqual([{ seat: 2, stopped: true, ms: 29000 }, { seat: 1 }, { seat: 3 }])
  expect(view(game, 'b', 100000).sorting?.me).toEqual({ stopped: true, ms: 29000 })
  for (const seat of [2, 4, undefined]) expect(play(game, { type: 'host', action: 'stop', seat }, at(101000))).toBeUndefined()
  expect(play(begin(), { type: 'host', action: 'stop', seat: 1 }, at(START - 1))).toBeUndefined()
})

it('servern säger till när nedräkningen börjar, och först därefter när klockan går', () => {
  const game = begin()
  expect(sortingCloses(game.sorting!)).toBe(COUNTDOWN_AT)
  const counting = run(game, { type: 'timeout' }, COUNTDOWN_AT)
  expect(view(counting, undefined, COUNTDOWN_AT).sorting).toMatchObject({ stage: 'countdown', remaining: 10000 })
  expect(sortingCloses(counting.sorting!)).toBe(START)
  expect(view(run(counting, { type: 'timeout' }, START), undefined, START).sorting?.stage).toBe('running')
})

it('TV:ns klocka fortsätter inte att räkna efter att spelet är klart', () => {
  let game = running()
  for (const player of players) game = stop(game, player, 100000)
  expect(view(game, undefined, 220000).sorting).not.toHaveProperty('clock')
})

// #521: en i taget eller i grupper. Startordningen slumpas och visas på TV:n.
it('startordningen är en ordning av alla deltagare, och alla samtidigt är förvalt', () => {
  const sorting = view(beginWith(five, () => 0), undefined, 1000).sorting!
  expect(sorting.size).toBe(5)
  expect(sorting.order!.slice().sort()).toEqual([1, 2, 3, 4, 5])
  expect(sorting).not.toHaveProperty('round')
})

it('en i taget: fem spelare med gruppstorlek två ger tre omgångar', () => {
  let game = run(beginWith(five), { type: 'host', action: 'sortsize', size: 2 }, 2000, five)
  expect(view(game, undefined, 2000).sorting).toMatchObject({ size: 2, round: 1, rounds: 3, materials: { bowls: 4 } })
  const [first, second] = view(game, undefined, 2000).sorting!.order!
  game = run(run(game, { type: 'timeout' }, COUNTDOWN_AT, five), { type: 'timeout' }, START, five)
  game = stop(stop(game, five[first - 1], 100000), five[second - 1], 110000)
  // Omgång 2 börjar med en ny minut, och de som redan har tävlat syns inte i väntelistan.
  expect(view(game, undefined, 110000).sorting).toMatchObject({ stage: 'preparation', round: 2, rounds: 3, remaining: 60000 })
  expect(view(game, undefined, 110000).sorting?.order).toHaveLength(3)
  expect(view(game, undefined, 110000).sorting?.times).toBeUndefined()
})

it('potten delas per omgång, och alla omgångar tillsammans delar ut hela potten en gång', () => {
  let game = run(beginWith(five), { type: 'host', action: 'sortsize', size: 2 }, 2000, five)
  const [first, second, third, fourth, fifth] = view(game, undefined, 2000).sorting!.order!
  game = run(run(game, { type: 'timeout' }, COUNTDOWN_AT, five), { type: 'timeout' }, START, five)
  game = stop(stop(game, five[first - 1], 100000), five[second - 1], 110000)
  expect(game.coins).toEqual({ [five[first - 1]]: 60, [five[second - 1]]: 40 })
  game = run(run(game, { type: 'timeout' }, 170000, five), { type: 'timeout' }, 180000, five)
  game = stop(stop(game, five[third - 1], 190000), five[fourth - 1], 200000)
  game = run(run(game, { type: 'timeout' }, 260000, five), { type: 'timeout' }, 270000, five)
  game = stop(game, five[fifth - 1], 280000)
  expect(view(game, undefined, 280000).sorting?.stage).toBe('done')
  // Alla fem är klara: 250 i sum, och ingen dubbelutdelning.
  expect(Object.values(game.coins ?? {}).reduce((sum, value) => sum + value, 0)).toBe(250)
  expect(game.coins?.[five[fifth - 1]]).toBe(50)
})

it('den som väntar kan flyttas före start, men inte när klockan går', () => {
  let game = run(beginWith(five), { type: 'host', action: 'sortsize', size: 2 }, 2000, five)
  const order = view(game, undefined, 2000).sorting!.order!
  const last = order[4]
  game = run(game, { type: 'host', action: 'sortmove', seat: last, to: 0 }, 2000, five)
  expect(view(game, undefined, 2000).sorting?.order).toEqual([last, ...order.slice(0, 4)])
  const started = run(run(game, { type: 'timeout' }, COUNTDOWN_AT, five), { type: 'timeout' }, START, five)
  expect(play(started, { type: 'host', action: 'sortmove', seat: last, to: 1 }, at(80000, five))).toBeUndefined()
  expect(play(started, { type: 'host', action: 'sortsize', size: 1 }, at(80000, five))).toBeUndefined()
})

it('gruppstorleken kan inte vara större än antalet deltagare', () => {
  expect(play(beginWith(players), { type: 'host', action: 'sortsize', size: 4 }, at(2000))).toBeUndefined()
})
