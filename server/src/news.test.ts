import { existsSync, readFileSync, statSync } from 'node:fs'
import { expect, it } from 'vitest'
import { AUCTION_ITEMS } from './auction.js'
import { devJump } from './devJump.js'
import { newGame, play, view, type Game } from './engine.js'
import { narration, narrationManuscript } from './narration.js'
import { sampleCatalogue } from './story-blocks.js'

// #946: vad som har hänt är en egen skärm efter Would you rather, före auktionen.
const players = ['a', 'b', 'c']
const context = (online = players) => ({ now: 1000, online, auction: AUCTION_ITEMS })
const run = (game: Game, command: Parameters<typeof play>[1], online?: string[]) => play(game, command, context(online))!

function news() {
  let game = run(newGame(), { type: 'start', players })
  game = run(game, { type: 'host', action: 'introdone' })
  // Förbi Would you rather och resultatlistan (#760).
  return run(run(game, { type: 'host', action: 'skip' }), { type: 'host', action: 'skip' })
}
const klar = (game: Game, who = players) => who.reduce((g, player) => run(g, { type: 'done', player }), game)

it('efter Would you rather visas bara vad som har hänt, och berättaren läser just den texten', () => {
  const game = news()
  const tv = view(game, undefined, 1000)
  expect(tv.news).toBe(true)
  expect(game.auction).toBeUndefined()
  expect(game.wait).toBeUndefined()
  const alarm = (tv.story as { alarm: string }).alarm
  expect(alarm).toMatch(/slår larm! /)
  expect(tv.narrationText).toBe(alarm)
  expect(narrationManuscript()[tv.narration!]).toBe(alarm)
  const phone = view(game, 'a', 1000)
  expect(phone.news).toBe(true)
  expect(phone).not.toHaveProperty('story')
  // #1122: vilken sorts händelse är redan sagd i larmet. Med den visar skärmarna rätt bild.
  expect(tv.handelse).toBe(game.mystery!.event)
  expect(phone.handelse).toBe(game.mystery!.event)
  expect(view(klar(game)).handelse).toBeUndefined()
  // Klippet som spelas är larmet för just den bybon och händelsen.
  expect(tv.narration).toBe(`berattare-larm-${game.mystery!.reporter}-${game.mystery!.story}`)
})

it('auktionen börjar när alla anslutna har tryckt Klar', () => {
  let game = klar(news(), ['a', 'b'])
  expect(view(game).news).toBe(true)
  expect(play(game, { type: 'next', player: 'a' }, context())).toBeUndefined()
  game = klar(game, ['c'])
  expect(view(game).news).toBeUndefined()
  expect(game.auction).toMatchObject({ opening: true, bids: [] })
  expect(game.done).toEqual([])
})

it('en frånkopplad nisse stoppar inte skärmen', () => {
  let game = klar(news(), ['a', 'b'])
  game = run(game, { type: 'sync' }, ['a', 'b'])
  expect(game.auction).toBeDefined()
})

it('TV:ns hoppa över går till auktionen, och utan auktion till redo-steget', () => {
  expect(run(news(), { type: 'host', action: 'skip' }).auction).toBeDefined()
  const without = play(news(), { type: 'host', action: 'skip' }, { now: 1000, online: players })!
  expect(without.auction).toBeUndefined()
  expect(without.wait).toBeUndefined()
  expect(view(without).preparation).toBeDefined()
})

it('står kvar under paus', () => {
  let game = run(news(), { type: 'host', action: 'pause' })
  expect(narration(game)).toBe('berattare-pausat')
  expect(play(game, { type: 'done', player: 'a' }, context())).toBeUndefined()
  game = run(game, { type: 'host', action: 'resume' })
  expect(view(game).news).toBe(true)
  expect(klar(game).auction).toBeDefined()
})

// Auktionen efter Would you rather, och auktionen efter ett minispel.
const opening = () => run(news(), { type: 'host', action: 'skip' })
const afterMinigame = (place: 'auction' = 'auction') => devJump(newGame(), players, place, 1000)!

it.each([['efter Would you rather', opening], ['efter ett minispel', afterMinigame]])('auktionen %s har varken händelsetext eller berättare om annat', (_, make) => {
  let game = make()
  expect(game.auction).toBeDefined()
  for (const player of [undefined, ...players]) {
    const seen = view(game, player, 1000)
    // Berättaren säger bara vad sakerna på auktionen är (#1074).
    expect(seen.narration).toBe(player ? undefined : 'berattare-auktion')
    expect(seen.narrationText).toBe(narrationManuscript()['berattare-auktion'])
    for (const key of ['story', 'news', 'tip', 'minigame', 'timing', 'sorting', 'reaction', 'bet', 'letters', 'drawing', 'result', 'wyr']) {
      expect((seen as unknown as Record<string, unknown>)[key], key).toBeUndefined()
    }
  }
  // Inte heller när buden är avgjorda.
  for (const player of players) game = run(game, { type: 'pass', player })
  expect(game.auction?.resolved).toBeDefined()
  for (const key of ['story', 'narration', 'result', 'minigame', 'letters']) expect((view(game, undefined, 1000) as unknown as Record<string, unknown>)[key], key).toBeUndefined()
})

it('larmet visas inte igen senare på platsen', () => {
  let game = opening()
  game = run(game, { type: 'host', action: 'skip' })
  expect(view(game).preparation).toBeDefined()
  expect(view(game).story).toBeUndefined()
})

it('varje händelsetext som kan visas har ett eget klipp, inläst från just den texten', () => {
  const audio = new URL('../../web/public/audio/', import.meta.url)
  const recorded = JSON.parse(readFileSync(new URL('berattare-klipp.json', audio), 'utf8'))
  const manuscript = narrationManuscript()
  const base = news()
  for (const pack of sampleCatalogue.packs) {
    for (const reporter of pack.villagers) {
      const game = { ...base, mystery: { ...base.mystery!, reporter, event: pack.event, story: pack.story, plan: [base.mystery!.plan[0], base.mystery!.plan[1], { ...base.mystery!.plan[2], block: pack.alarm }, base.mystery!.plan[3], base.mystery!.plan[4]] as const } } as unknown as Game
      const tv = view(game, undefined, 1000)
      const id = tv.narration!
      const text = (tv.story as { alarm: string }).alarm
      expect(manuscript[id], id).toBe(text)
      expect(recorded[id], id).toBe(text)
      expect(existsSync(new URL(`${id}.mp3`, audio)), id).toBe(true)
      expect(statSync(new URL(`${id}.mp3`, audio)).size, id).toBeGreaterThan(5000)
    }
  }
})

// Ägaren 2026-12-28 (#1126): vad som har hänt går att läsa och höra i spelboken under hela spelet.
it('varje mobil har larmet med klipp från att det visats och spelet ut, aldrig TV:n', () => {
  const game = news()
  const alarm = view(game, undefined, 1000).narrationText!
  // Händelsens sort väljer bilden i boken (#1122).
  const expected = { text: alarm, clip: narration(game)!, event: game.mystery!.event, story: game.mystery!.story }
  expect(view(game, 'a', 1000).alarm).toEqual(expected)
  for (const phase of ['round-2', 'round-7', 'final'] as const) {
    expect(view({ ...game, news: undefined, phase }, 'b', 1000).alarm).toEqual(expected)
  }
  expect(view(game, undefined, 1000).alarm).toBeUndefined()
  expect(narrationManuscript()[expected.clip]).toBe(alarm)
  expect(existsSync(new URL(`../../web/public/audio/${expected.clip}.mp3`, import.meta.url))).toBe(true)
})

it('larmet syns inte i spelboken förrän det har hänt', () => {
  const lobby = newGame()
  expect(view(lobby, 'a', 1000).alarm).toBeUndefined()
  const intro = run(lobby, { type: 'start', players })
  expect(view(intro, 'a', 1000).alarm).toBeUndefined()
  const wyr = run(intro, { type: 'host', action: 'introdone' })
  expect(view(wyr, 'a', 1000).alarm).toBeUndefined()
  expect(view(run(wyr, { type: 'host', action: 'skip' }), 'a', 1000).alarm).toBeUndefined()
})
