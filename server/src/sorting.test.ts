import { expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { sortingCloses, startSorting } from './sorting.js'

// Testgräns (#518): spelmotorns play() och view() med styrd klocka. Förberedelse från 1000, nedräkning från 61000, start vid 71000.
const players = ['a', 'b', 'c']
const COUNTDOWN_AT = 61000
const START = 71000
const LIMIT = START + 600000
const at = (now: number, online = players) => ({ now, online })
const run = (game: Game, command: Command, now: number, online = players) => {
  const next = play(game, command, at(now, online))
  expect(next, JSON.stringify(command)).toBeDefined()
  return next!
}
const stop = (game: Game, player: string, now: number) => run(game, { type: 'stop', player }, now)

function begin(online = players) {
  let game = play(newGame(), { type: 'start', players })!
  game = run(game, { type: 'host', action: 'introdone' }, 0)
  game = run(game, { type: 'host', action: 'skip' }, 0)
  game = run(game, { type: 'host', action: 'skip' }, 0)
  return startSorting(game, at(1000, online))!
}
const running = () => run(begin(), { type: 'timeout' }, START)

it('förbereder i en minut, räknar sedan ner från tio, och ingen kan stoppa innan klockan går', () => {
  const game = begin()
  expect(view(game, undefined, 1000).sorting).toEqual({ stage: 'preparation', remaining: 60000, times: [{ seat: 1 }, { seat: 2 }, { seat: 3 }] })
  expect(view(game, undefined, COUNTDOWN_AT).sorting).toMatchObject({ stage: 'countdown', remaining: 10000 })
  expect(play(game, { type: 'stop', player: 'a' }, at(START - 1))).toBeUndefined()
  expect(play(game, { type: 'timeout' }, at(COUNTDOWN_AT - 1))).toBeUndefined()
  expect(play(run(game, { type: 'timeout' }, COUNTDOWN_AT), { type: 'timeout' }, at(START - 1))).toBeUndefined()
  expect(view(running(), undefined, START).sorting).toEqual({ stage: 'running', clock: 0, times: [{ seat: 1 }, { seat: 2 }, { seat: 3 }] })
})

it('TV:n ser allas tider och mobilen bara den egna', () => {
  const game = stop(running(), 'c', 100000)
  expect(view(game, undefined, 100000).sorting).toEqual({ stage: 'running', clock: 29000, times: [{ seat: 1 }, { seat: 2 }, { seat: 3, stopped: true, ms: 29000 }] })
  expect(view(game, 'a', 100000).sorting).toEqual({ stage: 'running', me: { stopped: false, ms: 29000 } })
  expect(view(game, 'c', 100000).sorting?.me).toEqual({ stopped: true, ms: 29000 })
})

it('en spelares stopp ändrar bara den egna tiden, och en annan spelares vy innehåller den inte', () => {
  const game = stop(running(), 'a', 100000)
  expect(view(game, 'b', 100000).sorting).toEqual({ stage: 'running', me: { stopped: false, ms: 29000 } })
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
  expect(view(game, undefined, 91234).sorting?.times?.[1]).toEqual({ seat: 2, stopped: true, ms: 20234 })
  expect(view(game, 'a', 91234).sorting?.me).toEqual({ stopped: false, ms: 20234 })
})

it('klockan fortsätter för alla när en mobil tappar nätet, och den som kommer tillbaka kan stoppa', () => {
  let game = running()
  game = run(game, { type: 'stop', player: 'a' }, 100000, ['a', 'c'])
  game = run(game, { type: 'stop', player: 'c' }, 110000, ['a', 'c'])
  expect(view(game, undefined, 110000).sorting?.stage).toBe('running')
  expect(view(stop(game, 'b', 200000), 'b', 200000).sorting?.me).toEqual({ stopped: true, ms: 129000 })
})

it('stoppar den som är kvar efter tio minuter, och räknar den som ”Inte klar”', () => {
  const game = stop(running(), 'b', 100000)
  expect(play(game, { type: 'timeout' }, at(LIMIT - 1))).toBeUndefined()
  for (const command of [{ type: 'timeout' }, { type: 'stop', player: 'c' }] as const) {
    const ended = run(game, command, LIMIT + 100)
    expect(view(ended, undefined, LIMIT).sorting).toMatchObject({ stage: 'done', times: [{ seat: 1, missed: true }, { seat: 2, stopped: true, ms: 29000 }, { seat: 3, missed: true }] })
    expect(view(ended, 'a').sorting?.me).toEqual({ stopped: false, missed: true })
    expect(view(ended, 'b').sorting?.me).toEqual({ stopped: true, ms: 29000 })
  }
})

it('är klart när alla har stoppat eller lämnat, och sedan gäller fönstret efteråt', () => {
  let game = stop(stop(running(), 'a', 100000), 'b', 110000)
  game = run(game, { type: 'leave', player: 'c' }, 120000)
  expect(view(game, undefined, 120000)).toMatchObject({ sorting: { stage: 'done' }, wait: { after: true, remaining: 180000 } })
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
  expect(view(game, undefined, 100000).sorting?.times).toEqual([{ seat: 1 }, { seat: 2, stopped: true, ms: 29000 }, { seat: 3 }])
  expect(view(game, 'b', 100000).sorting?.me).toEqual({ stopped: true, ms: 29000 })
  // Bara en gång, bara för någon som finns, och aldrig innan klockan går.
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
