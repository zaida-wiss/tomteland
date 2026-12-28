import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import { newGame, play, view, WAIT_TIME, type Game } from './engine.js'
import { devJump } from './devJump.js'
import { sampleCatalogue } from './story-blocks.js'
import { dealTips, tipManuscript } from './tips.js'

// Testgräns (#212): spelmotorns play() och view() med styrd klocka. Bara tidpunkten för samtalen styrs i testet.
const players = ['a', 'b', 'c']
const at = (now: number, online = players) => ({ now, online })
const skip = (game: Game, now: number) => play(game, { type: 'host', action: 'skip' }, at(now))!
const call = (game: Game, player: string | undefined, now: number) => view(game, player, now).tip
const hangup = (game: Game, player: string, now: number) => play(game, { type: 'tipheard', player, id: call(game, player, now)!.id }, at(now))!

function toMinigame(game: Game, now: number) {
  for (const player of players) game = play(game, { type: 'ready', phase: game.phase, player }, at(now))!
  return game
}
function first(now = 1000) {
  let game = play(newGame(), { type: 'start', players })!
  game = play(game, { type: 'host', action: 'introdone' }, at(now))!
  // Förbi Would you rather och skärmen med vad som har hänt (#946).
  return toMinigame(skip(skip(skip(game, now), now), now), now)
}
// Fönstret efter minispelet öppnas vid tiden 1000. a ringer efter 60 s, b efter 120 s och c efter 170 s.
function opened(): Game {
  // Minispelet, utfallet och resultatlistan (#760).
  const game = skip(skip(skip(first(), 1000), 1000), 1000)
  const left: Record<string, number> = { a: 120000, b: 60000, c: 10000 }
  return { ...game, tips: game.tips!.map(tip => ({ ...tip, rings: left[tip.player] })) }
}

it('varje spelare får ett tips på varje plats, och aldrig samma två gånger', () => {
  let game = first()
  const heard: Record<string, string[]> = { a: [], b: [], c: [] }
  for (let place = 2; place <= 10; place++) {
    expect(view(game).phase).toBe('round-' + place)
    expect(game.tips?.filter(tip => tip.phase === game.phase) ?? []).toEqual([])
    // Minispelet, utfallet och resultatlistan (#760).
    game = skip(skip(skip(game, 1000), 1000), 1000)
    for (const player of players) {
      const own = game.tips!.filter(tip => tip.player === player && tip.phase === game.phase)
      expect(own).toHaveLength(1)
      expect(own[0].rings).toBeGreaterThan(0)
      expect(own[0].rings).toBeLessThanOrEqual(WAIT_TIME)
      heard[player].push(call(game, player, 1000 + WAIT_TIME)!.message)
      game = hangup(game, player, 1000 + WAIT_TIME)
      expect(call(game, player, 1000 + WAIT_TIME)).toBeUndefined()
    }
    game = skip(game, 1000 + WAIT_TIME)
    for (const player of players) game = play(game, { type: 'done', player }, at(2000))!
    game = play(game, { type: 'next', player: 'a' }, at(1000))!
    if (place < 10) game = toMinigame(game, 1000)
  }
  expect(game.phase).toBe('final')
  for (const player of players) expect(new Set(heard[player]).size).toBe(9)
})

it('tiden lottas för var och en i hela fönstret', () => {
  const draws = [0, WAIT_TIME - 1, 5]
  const sizes: number[] = []
  const { tips, ...without } = opened()
  expect(tips).toHaveLength(3)
  const dealt = dealTips(without, WAIT_TIME, size => { sizes.push(size); return draws.shift()! })
  expect(sizes).toEqual([WAIT_TIME, WAIT_TIME, WAIT_TIME])
  expect(dealt.tips!.map(tip => tip.rings)).toEqual([1, WAIT_TIME, 6])
  // Samma plats delar aldrig ut igen.
  expect(dealTips(dealt, WAIT_TIME)).toBe(dealt)
})

it('ringer bara hos mottagaren, från den bestämda tiden tills hen har lagt på', () => {
  let game = opened()
  expect(call(game, 'a', 60999)).toBeUndefined()
  expect(Object.keys(call(game, 'a', 61000)!).sort()).toEqual(['clip', 'id', 'message'])
  for (const other of ['b', 'c', undefined, 'okänd']) expect(call(game, other, 61000)).toBeUndefined()
  expect(call(game, 'a', 100000)).toEqual(call(game, 'a', 61000))
  const { id } = call(game, 'a', 61000)!
  // Ingen kan lägga på innan det ringer, eller åt någon annan.
  expect(play(game, { type: 'tipheard', player: 'a', id }, at(60999))).toBeUndefined()
  expect(play(game, { type: 'tipheard', player: 'b', id }, at(61000))).toBeUndefined()
  game = hangup(game, 'a', 61000)
  expect(call(game, 'a', 170000)).toBeUndefined()
  expect(play(game, { type: 'tipheard', player: 'a', id }, at(61000))).toBeUndefined()
  expect(call(game, 'b', 121000)).toBeDefined()
})

it('TV:n och de andra ser inget om tipsen, och tipset kostar inget', () => {
  const game = opened()
  const texts = Object.values(tipManuscript())
  for (const now of [1000, 61000, 121000, 181000]) {
    const tv = JSON.stringify(view(game, undefined, now, ['x', 'y', 'z'], players))
    expect(tv).not.toMatch(/tips|"call"|"tip"|anonym/i)
    for (const text of texts) expect(tv).not.toContain(text)
  }
  // Motorns uppgifter om tidpunkt och mottagare lämnar aldrig servern.
  expect(JSON.stringify(view(game, 'a', 61000))).not.toMatch(/rings|answered|"tips"/)
  expect(hangup(game, 'a', 61000).coins).toEqual(game.coins)
})

it('paus fryser tiden till samtalet och tystar det som redan ringer', () => {
  let game = play(opened(), { type: 'host', action: 'pause' }, at(31000))!
  expect(call(game, 'a', 900000)).toBeUndefined()
  game = play(game, { type: 'host', action: 'resume' }, at(900000))!
  expect(call(game, 'a', 929999)).toBeUndefined()
  const before = call(game, 'a', 930000)
  expect(before).toBeDefined()
  game = play(game, { type: 'host', action: 'pause' }, at(931000))!
  expect(call(game, 'a', 931000)).toBeUndefined()
  game = play(game, { type: 'host', action: 'resume' }, at(950000))!
  expect(call(game, 'a', 950000)).toEqual(before)
})

// Ägaren 2026-12-28 (#1117): samtal ringer bara i detektivstugan, så ett överhoppat tips väntar till nästa.
it('hoppar TV:n över fönstret väntar tipsen som är kvar till nästa stuga', () => {
  let game = hangup(opened(), 'a', 61000)
  game = skip(game, 62000)
  expect(call(game, 'a', 62000)).toBeUndefined()
  for (const player of ['b', 'c']) expect(call(game, player, 62000)).toBeUndefined()
  // Hoppas minispelet över under paus delas tipsen ut ändå, men det ringer först efteråt.
  const paused = skip(skip(skip(play(first(), { type: 'pause', player: 'a' }, at(2000))!, 3000), 3000), 3000)
  expect(paused.tips).toHaveLength(3)
  expect(call(skip(paused, 4000), 'a', 4000)).toBeUndefined()
})

it('ett obesvarat tips finns kvar till nästa plats men stör inte minispelet', () => {
  let game = opened()
  for (const player of ['a', 'b']) game = hangup(game, player, 171000 + WAIT_TIME)
  const missed = call(game, 'c', 181000)!
  game = skip(game, 181000)
  // c är frånkopplad, så de andra går vidare.
  for (const player of ['a', 'b']) game = play(game, { type: 'done', player }, at(181000, ['a', 'b']))!
  game = play(game, { type: 'next', player: 'a' }, at(181000, ['a', 'b']))!
  // Redo-steget kommer direkt (ägaren 2026-12-27): det missade ringer först efter minispelet.
  expect(missed).toBeDefined()
  expect(call(game, 'c', 181000)).toBeUndefined()
  const playing = toMinigame(game, 181000)
  expect(playing.minigame?.finished).toBe(false)
  expect(call(playing, 'c', 181000)).toBeUndefined()
  // Efter minispelet ringer det missade först, sedan platsens eget.
  // Förbi utfallet och resultatlistan (#760). Där ringer inget.
  expect(call(skip(playing, 200000), 'c', 200000)).toBeUndefined()
  const after = skip(skip(skip(playing, 200000), 200000), 200000)
  expect(call(after, 'c', 200000)).toEqual(missed)
  const own = call(hangup(after, 'c', 200000), 'c', 200000 + WAIT_TIME)!
  expect(own.id).not.toBe(missed.id)
})

it.each(['timing', 'sorting', 'balloons', 'reaction', 'bet', 'letters', 'drawing', 'auction'] as const)('ett kvarvarande tips ringer inte under %s, utan efteråt', place => {
  const game = devJump(newGame(), players, place, 1000)!
  const waiting: Game = { ...game, tips: [{ player: 'a', phase: 'round-2', rings: 1, text: 0 }] }
  expect(call(waiting, 'a', 1000)).toBeUndefined()
  expect(play(waiting, { type: 'tipheard', player: 'a', id: 'round-2' }, at(1000))).toBeUndefined()
  // I stugan, utan minispelet eller auktionen, ringer samma tips, så att det är de som håller det tyst.
  const after: Game = { ...waiting, timing: undefined, sorting: undefined, reaction: undefined, bet: undefined, letters: undefined, drawing: undefined, drawingMatch: undefined, auction: undefined, wait: { after: true, deadline: 1000 }, ready: undefined }
  expect(call(after, 'a', 1000)?.id).toBe('round-2')
})

it('den som har lämnat får inget samtal, och ett avgjort spel ringer inte', () => {
  const game = opened()
  expect(call(play(game, { type: 'leave', player: 'a' }, at(61000))!, 'a', 61000)).toBeUndefined()
  expect(call({ ...game, winner: 'b' }, 'a', 61000)).toBeUndefined()
})

it('utvecklingshoppet samlar inte på sig samtal från platserna som hoppades över', () => {
  const game = devJump(newGame(), players, 'round-7', 1000)!
  for (const player of players) expect(call(game, player, 1000)).toBeUndefined()
  expect(game.tips!.every(tip => tip.answered)).toBe(true)
})

it('provtexterna pekar inte ut något i mysteriet och har varsitt röstklipp', () => {
  const manuscript = tipManuscript()
  const words = sampleCatalogue.packs.flatMap(pack => [...pack.items, ...pack.places]).map(word => word.toLowerCase())
  for (const [clip, text] of Object.entries(manuscript)) {
    for (const word of words) expect(text.toLowerCase()).not.toContain(word)
    expect(existsSync(new URL(`../../web/public/audio/${clip}.mp3`, import.meta.url)), clip).toBe(true)
  }
  // Ingen av trettio får samma text på en plats (#213).
  const many = Array.from({ length: 30 }, (_, i) => 'p' + i)
  const dealt = dealTips({ ...newGame(), phase: 'round-2', players: many }, WAIT_TIME).tips!
  const shared = Object.keys(manuscript).map((_, i) => dealt.filter(tip => tip.text === i).length)
  expect(Math.max(...shared)).toBe(1)
})

it('ringer inte medan ett köpt samtal pågår, så att samtalen inte täcker varandra', () => {
  const game = opened()
  const buying = { ...game, calls: { a: { villager: 'x', phase: game.phase } } }
  expect(call(buying, 'a', 61000)).toBeUndefined()
  expect(call({ ...buying, calls: { a: { ...buying.calls.a, done: true } } }, 'a', 61000)).toBeDefined()
})

// #213: olika tips till alla spelare på samma plats, även med 2, 10 och 30 mottagare.
const names = (count: number) => Array.from({ length: count }, (_, i) => 'p' + i)
const dealtFor = (count: number) => dealTips({ ...newGame(), phase: 'round-2', players: names(count) }, WAIT_TIME).tips!

it.each([2, 10])('%i mottagare på samma plats får var sin provtext', count => {
  const dealt = dealtFor(count)
  expect(new Set(dealt.map(tip => tip.text)).size).toBe(count)
})

it('trettio mottagare på samma plats får var sin provtext, också i ord', () => {
  const dealt = dealtFor(30)
  expect(new Set(dealt.map(tip => tip.text)).size).toBe(30)
  const texts = Object.values(tipManuscript())
  expect(new Set(dealt.map(tip => texts[tip.text])).size).toBe(30)
})

it('varje spelare ser bara sitt eget tips, också med trettio mottagare', () => {
  const game = { ...newGame(), phase: 'round-2' as const, players: names(30), tips: dealtFor(30), wait: { after: true, deadline: 0 } }
  const timeOpen = WAIT_TIME + 1000
  for (const player of names(30)) {
    const own = game.tips!.find(tip => tip.player === player)!
    const shown = view(game, player, timeOpen).tip
    expect(shown?.message).toBe(Object.values(tipManuscript())[own.text])
    expect(shown?.id).toBe('round-2')
  }
})

it('återanslutning ger samma tips och lottar inte om', () => {
  const game = { ...newGame(), phase: 'round-2' as const, players: names(10), tips: dealtFor(10), wait: { after: true, deadline: 0 } }
  const before = view(game, 'p3', WAIT_TIME + 1000).tip
  expect(dealTips(game, WAIT_TIME)).toBe(game)
  expect(view(game, 'p3', WAIT_TIME + 1000).tip).toEqual(before)
})
