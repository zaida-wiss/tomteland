import { expect, it } from 'vitest'
import { newGame, play, view, type Command, type Game } from './engine.js'
import { narration } from './narration.js'
import { startTiming } from './timing.js'

// Testgräns (#514): spelmotorns play() och view() med styrd klocka. Start vid 1000, klockan går från 11000.
const players = ['a', 'b', 'c']
const START = 11000
const LIMIT = START + 360000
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
  // Förbi resultatlistan (#760) och skärmen med vad som har hänt (#946).
  game = run(game, { type: 'host', action: 'skip' }, 0)
  game = run(game, { type: 'host', action: 'skip' }, 0)
  game = run(game, { type: 'host', action: 'skip' }, 0)
  // Reglerna för placering och pott prövas på sista omgången, utan något samlat före den (#1011). Omgångarna: timingRounds.test.ts.
  const started = startTiming(game, at(1000, online))!
  return { ...started, timing: { ...started.timing!, round: 6 } }
}
const running = () => run(begin(), { type: 'timeout' }, START)

it('räknar ner från tio, och ingen kan stoppa innan klockan går', () => {
  const game = begin()
  expect(view(game, undefined, 1000).timing).toEqual({ stage: 'countdown', countdown: 10000, round: 6, rounds: 6, stopped: [] })
  expect(view(game, undefined, 4000).timing?.countdown).toBe(7000)
  expect(play(game, { type: 'stop', player: 'a' }, at(START - 1))).toBeUndefined()
  expect(play(game, { type: 'timeout' }, at(START - 1))).toBeUndefined()
  expect(view(running(), undefined, START).timing).toEqual({ stage: 'running', round: 6, rounds: 6, stopped: [] })
})

it('visar vilka som har stoppat i ordning, och varje deltagare kan bara stoppa en gång', () => {
  let game = stop(stop(running(), 'c', 100000), 'a', 140000)
  expect(view(game, undefined, 140000).timing).toEqual({ stage: 'running', round: 6, rounds: 6, stopped: [3, 1] })
  expect(view(game, 'a', 140000).timing?.me).toEqual({ stopped: true })
  expect(view(game, 'b', 140000).timing?.me).toEqual({ stopped: false })
  expect(play(game, { type: 'stop', player: 'a' }, at(141000))).toBeUndefined()
  expect(play(game, { type: 'stop', player: 'okänd' }, at(141000))).toBeUndefined()
  game = stop(game, 'b', 150000)
  expect(view(game, undefined, 150000).timing).toEqual({ stage: 'done', round: 6, rounds: 6, stopped: [3, 1, 2], reveal: { step: 0, next: 5000, results: [{ seat: 3, time: 89000, place: 3, amount: 30 }, { seat: 1, time: 129000, place: 1, amount: 75, winner: true }, { seat: 2, time: 139000, place: 2, amount: 45 }] } })
})

it('skickar ingen tid till någon skärm medan klockan går', () => {
  const game = stop(running(), 'b', 91234)
  for (const viewer of [undefined, ...players]) {
    // Vyn är densamma när som helst, så inget i den kan användas som klocka. Det gäller även en ny anslutning.
    expect(view(game, viewer, 300000)).toEqual(view(game, viewer, 91234))
    expect(JSON.stringify(view(game, viewer, 91234))).not.toMatch(/91234|80234|11000|countdown/)
  }
})

it('klockan fortsätter för alla när en mobil tappar nätet, och den som kommer tillbaka kan stoppa', () => {
  let game = running()
  game = run(game, { type: 'stop', player: 'a' }, 100000, ['a', 'c'])
  game = run(game, { type: 'stop', player: 'c' }, 110000, ['a', 'c'])
  expect(view(game, undefined, 110000).timing?.stage).toBe('running')
  expect(view(stop(game, 'b', 200000), undefined, 200000).timing).toEqual({ stage: 'done', round: 6, rounds: 6, stopped: [1, 3, 2], reveal: { step: 0, next: 5000, results: [{ seat: 1, time: 89000, place: 2, amount: 45 }, { seat: 3, time: 99000, place: 1, amount: 75, winner: true }, { seat: 2, time: 189000, place: 3, amount: 30 }] } })
})

it('stoppar den som är kvar efter sex minuter och säger det bara till den spelaren', () => {
  const game = stop(running(), 'b', 100000)
  expect(play(game, { type: 'timeout' }, at(LIMIT - 1))).toBeUndefined()
  // Klockan slår till med lite fördröjning. Ett tryck efter gränsen räknas inte som ett eget stopp.
  for (const command of [{ type: 'timeout' }, { type: 'stop', player: 'c' }] as const) {
    const ended = run(game, command, LIMIT + 100)
    expect(view(ended, undefined, LIMIT).timing).toEqual({ stage: 'done', round: 6, rounds: 6, stopped: [2, 1, 3], reveal: { step: 0, next: 5000, results: [{ seat: 2, time: 89000, place: 1, amount: 150, winner: true }, { seat: 1, time: 360000, place: 2, amount: 0, late: true }, { seat: 3, time: 360000, place: 3, amount: 0, late: true }] } })
    expect(view(ended, 'a').timing?.me).toEqual({ stopped: true, late: true })
    expect(view(ended, 'c').timing?.me).toEqual({ stopped: true, late: true })
    expect(view(ended, 'b').timing?.me).toEqual({ stopped: true })
  }
})

it('är klart när alla har stoppat eller lämnat, och sedan gäller de tre minuterna efteråt', () => {
  let game = stop(stop(running(), 'a', 100000), 'b', 110000)
  game = run(game, { type: 'leave', player: 'c' }, 120000)
  expect(view(game, undefined, 120000)).toMatchObject({ summary: 'outcome', timing: { stage: 'done', stopped: [1, 2] } })
  // Förbi utfallet och resultatlistan (#760). Listan har ingen egen timing-vy.
  game = run(game, { type: 'host', action: 'skip' }, 120000)
  game = run(game, { type: 'host', action: 'skip' }, 120000)
  expect(view(game, undefined, 120000)).toMatchObject({ wait: { after: true, remaining: 180000 } })
  game = run(game, { type: 'host', action: 'skip' }, 130000)
  for (const player of ['a', 'b']) game = run(game, { type: 'done', player }, 130000)
  game = run(game, { type: 'next', player: 'a' }, 130000)
  expect(game.phase).toBe('round-3')
  expect(view(game, undefined, 130000)).not.toHaveProperty('timing')
})

it('den som lämnar försvinner ur listan', () => {
  const game = run(stop(running(), 'a', 100000), { type: 'leave', player: 'a' }, 110000)
  expect(view(game, undefined, 110000).timing).toEqual({ stage: 'running', round: 6, rounds: 6, stopped: [] })
})

it('går inte att pausa eller lämna platsen medan klockan går, men TV:n kan hoppa över', () => {
  const game = running()
  for (const command of [{ type: 'pause', player: 'a' }, { type: 'host', action: 'pause' }, { type: 'done', player: 'a' },
    { type: 'next', player: 'a' }] as const) expect(play(game, command, at(50000))).toBeUndefined()
  expect(view(run(game, { type: 'host', action: 'skip' }, 50000), undefined, 50000).timing?.stage).toBe('done')
})

it('den som inte var ansluten vid start tittar på, och berättaren är tyst', () => {
  const game = run(begin(['a', 'b']), { type: 'timeout' }, START)
  expect(view(game, 'c').timing).not.toHaveProperty('me')
  expect(play(game, { type: 'stop', player: 'c' }, at(50000))).toBeUndefined()
  expect(narration(game)).toBeUndefined()
})

it('berättaren säger inget medan listan visas eller efteråt, så att texten inte täcker den', () => {
  let game = running()
  game = stop(game, 'a', 100000)
  game = stop(game, 'b', 110000)
  game = stop(game, 'c', 130000)
  expect(narration(game)).toBeUndefined()
  // Larmet har sin egen skärm efter Would you rather och kommer inte tillbaka (#946).
  // Förbi utfallet och resultatlistan (#760).
  game = run(run(game, { type: 'host', action: 'skip' }, 130000), { type: 'host', action: 'skip' }, 130000)
  expect(narration(run(game, { type: 'timeout' }, 310000))).toBeUndefined()
})

// Utfallet (#515): tiderna i stoppordning, sedan vinnaren efter fem sekunder, sedan sorteringen efter ytterligare fem.
const SHOW = 5000
const duo = () => run(begin(['a', 'b']), { type: 'timeout' }, START, ['a', 'b'])
const reveal = (game: Game, now: number) => view(game, undefined, now).timing?.reveal

it('visar tiderna, platserna och vinnaren i stoppordning, och stegen följer servertiden', () => {
  let game = run(duo(), { type: 'stop', player: 'a' }, START + 110000, ['a', 'b'])
  game = run(game, { type: 'stop', player: 'b' }, START + 125000, ['a', 'b'])
  const done = START + 125000
  // Allt utfall finns i vyn redan från start, så att omladdning ger samma steg. Skärmen visar det steg för steg.
  const results = [{ seat: 1, time: 110000, place: 2, amount: 40 }, { seat: 2, time: 125000, place: 1, amount: 60, winner: true }]
  expect(reveal(game, done)).toEqual({ step: 0, next: SHOW, results })
  expect(reveal(game, done + SHOW)).toEqual({ step: 1, next: SHOW, results })
  expect(reveal(game, done + 2 * SHOW)).toEqual({ step: 2, results })
})

it('två som ligger lika nära två minuter delar inte första plats: de spelar om', () => {
  let game = run(duo(), { type: 'stop', player: 'a' }, START + 100000, ['a', 'b'])
  game = run(game, { type: 'stop', player: 'b' }, START + 140000, ['a', 'b'])
  expect(view(game, undefined, START + 140000 + 2 * SHOW).timing).toMatchObject({ stage: 'ready', redo: { missing: [1, 2], open: true } })
  expect(game.coins ?? {}).toEqual({})
})
it('den som stoppas efter sex minuter hamnar sist utan tomtepengar, och resten delar hela potten', () => {
  let game = run(begin(), { type: 'timeout' }, START)
  game = run(game, { type: 'stop', player: 'a' }, START + 100000)
  game = run(game, { type: 'stop', player: 'c' }, START + 130000)
  game = run(game, { type: 'timeout' }, START + 360000)
  expect(reveal(game, START + 360000 + 2 * SHOW)?.results).toEqual([
    { seat: 1, time: 100000, place: 2, amount: 60 },
    { seat: 3, time: 130000, place: 1, amount: 90, winner: true },
    { seat: 2, time: 360000, place: 3, amount: 0, late: true }
  ])
  expect(game.coins).toEqual({ a: 60, c: 90 })
})

it('betalar potten en gång, och ett nytt tryck eller omladdning ger ingen ny utdelning', () => {
  let game = run(duo(), { type: 'stop', player: 'a' }, START + 100000, ['a', 'b'])
  game = run(game, { type: 'stop', player: 'b' }, START + 110000, ['a', 'b'])
  expect(game.coins).toEqual({ a: 40, b: 60 })
  expect(play(game, { type: 'stop', player: 'a' }, at(START + 200000, ['a', 'b']))).toBeUndefined()
  expect(game.coins).toEqual({ a: 40, b: 60 })
  expect(reveal(game, START + 400000)?.step).toBe(2)
})

it('ingen blir vinnare när ingen har stoppat i tid', () => {
  const game = run(duo(), { type: 'timeout' }, START + 360000, ['a', 'b'])
  expect(reveal(game, START + 370000)?.results.map(row => [row.amount, row.winner])).toEqual([[0, undefined], [0, undefined]])
})

it('att hoppa över minispelet ger inget utfall och inga tomtepengar', () => {
  let game = run(running(), { type: 'stop', player: 'a' }, START + 3000)
  game = run(game, { type: 'host', action: 'skip' }, START + 4000)
  expect(game.coins ?? {}).toEqual({})
  expect(reveal(game, START + 20000)).toBeUndefined()
})

it('ett spel som var klart före utfallet infördes får inget utfall i efterhand', () => {
  const old = run(running(), { type: 'host', action: 'skip' }, START + 4000)
  const game = run(old, { type: 'host', action: 'pause' }, START + 5000)
  expect(reveal(game, START + 5000)).toBeUndefined()
})

it('avrundningen vid delad andraplats går till vinnaren', () => {
  let game = run(begin(), { type: 'timeout' }, START)
  game = run(game, { type: 'stop', player: 'a' }, START + 110000)
  game = run(game, { type: 'stop', player: 'b' }, START + 120000)
  game = run(game, { type: 'stop', player: 'c' }, START + 130000)
  expect(game.coins).toEqual({ a: 37, b: 76, c: 37 })
})

// Omspelet (#633): två eller fler delar första plats spelar om, bara de, en chans var och upprepas tills en vinnare finns. Pottens del för dem är det de skulle ha delat.
const COUNTDOWN_MS = 10000
const tie = () => {
  let game = run(begin(), { type: 'timeout' }, START)
  game = run(game, { type: 'stop', player: 'a' }, START + 110000)
  game = run(game, { type: 'stop', player: 'c' }, START + 110000)
  return run(game, { type: 'stop', player: 'b' }, START + 130000)
}
// Mellansteget visas i tio sekunder (beslut 2026-12-25). Sedan väntar omspelet på Redo från de delade ettorna, och startar inte av sig självt.
const OPEN = START + 130000 + 2 * SHOW
const REPLAY = OPEN + COUNTDOWN_MS
const first = [
  { seat: 1, time: 110000, place: 1, amount: 50, winner: true, shared: true },
  { seat: 3, time: 110000, place: 1, amount: 50, winner: true, shared: true },
  { seat: 2, time: 130000, place: 1, amount: 50, winner: true, shared: true }
]
const redone = (game: Game, players: string[], now: number) => players.reduce((next, player) => run(next, { type: 'redo', player }, now), game)
// Alla tre har tryckt Redo när mellansteget är slut: omspelets nedräkning startar då.
const replaying = () => redone(tie(), ['a', 'b', 'c'], OPEN)

it('mellansteget visas i tio sekunder, och omspelet väntar sedan på Redo i stället för att starta', () => {
  const game = tie()
  expect(view(game, undefined, START + 130000).timing).toEqual({ stage: 'ready', stopped: [], replay: true, reveal: { step: 0, next: SHOW, results: first }, redo: { missing: [1, 3, 2], open: false } })
  expect(view(game, undefined, OPEN).timing).toEqual({ stage: 'ready', stopped: [], replay: true, reveal: { step: 2, results: first }, redo: { missing: [1, 3, 2], open: true } })
  expect(view(game, 'b', OPEN).timing?.me).toEqual({ stopped: false, redo: true })
  expect(view(game, 'b', OPEN - 1).timing?.me).toEqual({ stopped: false })
  expect(view(game, undefined, OPEN + 100000).timing?.stage).toBe('ready')
  expect(play(game, { type: 'timeout' }, at(OPEN + 100000))).toBeUndefined()
  expect(play(game, { type: 'stop', player: 'a' }, at(OPEN + 100000))).toBeUndefined()
})

it('Redo går bara att trycka efter tio sekunder, och bara en gång per deltagare', () => {
  const game = tie()
  expect(play(game, { type: 'redo', player: 'a' }, at(OPEN - 1))).toBeUndefined()
  const once = run(game, { type: 'redo', player: 'a' }, OPEN)
  expect(play(once, { type: 'redo', player: 'a' }, at(OPEN + 1000))).toBeUndefined()
  expect(view(once, undefined, OPEN).timing?.redo).toEqual({ missing: [3, 2], open: true })
  expect(view(once, 'a', OPEN).timing?.me).toEqual({ stopped: false })
})

it('omspelet startar med nedräkning först när alla de delade ettorna har tryckt Redo', () => {
  let game = redone(tie(), ['a', 'c'], OPEN)
  expect(view(game, undefined, OPEN).timing?.stage).toBe('ready')
  game = run(game, { type: 'redo', player: 'b' }, OPEN + 30000)
  expect(view(game, undefined, OPEN + 30000).timing).toEqual({ stage: 'countdown', countdown: COUNTDOWN_MS, stopped: [], replay: true, reveal: { step: 2, results: first } })
  expect(play(game, { type: 'timeout' }, at(OPEN + 30000 + COUNTDOWN_MS - 1))).toBeUndefined()
  expect(view(run(game, { type: 'timeout' }, OPEN + 40000), undefined, OPEN + 40000).timing?.stage).toBe('running')
})

it('den som lämnar medan omspelet väntar på Redo räknas inte med, och omspelet startar när de andra har tryckt', () => {
  let game = redone(tie(), ['a', 'c'], OPEN)
  game = run(game, { type: 'leave', player: 'b' }, OPEN + 5000)
  expect(view(game, undefined, OPEN + 5000).timing).toEqual({ stage: 'countdown', countdown: COUNTDOWN_MS, stopped: [], replay: true, reveal: { step: 2, results: first } })
})

it('under omspelet visas inte första omgångens utfall, bara tiden och stoppen', () => {
  const game = run(replaying(), { type: 'timeout' }, REPLAY)
  expect(view(game, undefined, REPLAY + 1000).timing).toEqual({ stage: 'running', stopped: [], replay: true })
})

it('omspelet ger pottens del efter placering, närmast två minuter först', () => {
  let game = run(replaying(), { type: 'timeout' }, REPLAY)
  game = run(game, { type: 'stop', player: 'a' }, REPLAY + 100000)
  game = run(game, { type: 'stop', player: 'c' }, REPLAY + 120000)
  game = run(game, { type: 'stop', player: 'b' }, REPLAY + 125000)
  expect(reveal(game, REPLAY + 125000 + 2 * SHOW)?.results).toEqual([
    { seat: 1, time: 100000, place: 3, amount: 30 },
    { seat: 3, time: 120000, place: 1, amount: 75, winner: true },
    { seat: 2, time: 125000, place: 2, amount: 45 }
  ])
  expect(game.coins).toEqual({ a: 30, b: 45, c: 75 })
  expect(play(game, { type: 'stop', player: 'a' }, at(REPLAY + 200000))).toBeUndefined()
})

it('lika första plats i omspelet ger ett nytt omspel för dem, och det upprepas tills en vinnare finns', () => {
  let game = run(replaying(), { type: 'timeout' }, REPLAY)
  game = run(game, { type: 'stop', player: 'b' }, REPLAY + 100000)
  game = run(game, { type: 'stop', player: 'a' }, REPLAY + 120000)
  game = run(game, { type: 'stop', player: 'c' }, REPLAY + 120000)
  // a och c delar första plats i omspelet: bara de spelar om, och mellansteget visas först (beslut 2026-12-25).
  const again = REPLAY + 120000 + 2 * SHOW
  expect(view(game, undefined, again).timing).toMatchObject({ stage: 'ready', redo: { missing: [1, 3], open: true } })
  expect(game.coins ?? {}).toEqual({})
  game = redone(game, ['a', 'c'], again)
  game = run(game, { type: 'stop', player: 'a' }, again + COUNTDOWN_MS + 110000)
  game = run(game, { type: 'stop', player: 'c' }, again + COUNTDOWN_MS + 140000)
  // Den ensamma vinnaren får sin del av pottens resterande del. Potten betalas en gång, och ingen tredje omgång startar.
  expect(view(game, undefined, again + COUNTDOWN_MS + 140000 + 2 * SHOW).timing?.stage).toBe('done')
  expect(game.coins).toEqual({ a: 72, c: 48, b: 30 })
  expect(reveal(game, again + COUNTDOWN_MS + 140000 + 2 * SHOW)?.results).toEqual([
    { seat: 1, time: 110000, place: 1, amount: 72, winner: true },
    { seat: 3, time: 140000, place: 2, amount: 48 },
    { seat: 2, time: 100000, place: 3, amount: 30 }
  ])
})

// Delad plats markeras som delad även lägre ned, utan vinnarflagga (beslut 2026-12-25, #633).
it('den som delar en lägre plats markeras som delad, men är inte vinnare', () => {
  let game = run(begin(), { type: 'timeout' }, START)
  game = run(game, { type: 'stop', player: 'a' }, START + 100000)
  game = run(game, { type: 'stop', player: 'b' }, START + 110000)
  game = run(game, { type: 'stop', player: 'c' }, START + 140000)
  expect(reveal(game, START + 140000 + 2 * SHOW)?.results).toEqual([
    { seat: 1, time: 100000, place: 2, amount: 37, shared: true },
    { seat: 2, time: 110000, place: 1, amount: 76, winner: true },
    { seat: 3, time: 140000, place: 2, amount: 37, shared: true }
  ])
})
