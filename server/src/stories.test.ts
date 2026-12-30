import { expect, it } from 'vitest'
import { newGame, play, view, type Game } from './engine.js'
import { createMystery } from './mystery.js'
import { larmId, narrationManuscript } from './narration.js'
import { NISSE_IDS, NISSAR } from './nisseTexter.js'
import { alarmText } from './presentation.js'
import { explanation, sampleCatalogue } from './story-blocks.js'

// Testgräns (#1265): katalogen, createMystery och berättarens manus. 21 nya barnvänliga mysterier utöver de två gamla.
const family = sampleCatalogue.packs.filter(pack => pack.tone === 'family')
const original = ['disappearance', 'theft']
const added = family.filter(pack => !original.includes(pack.story))
const profiles = [{ player: 'a' }, { player: 'b', child: true }, { player: 'c' }]

it('har 30 mysterier för familjen, med egen rubrik, och Hålet i isen bland dem', () => {
  expect(family).toHaveLength(30)
  expect(added).toHaveLength(28)
  for (const key of ['story', 'title', 'alarm', 'id'] as const) expect(new Set(family.map(pack => pack[key])).size, key).toBe(30)
  expect(added.map(pack => pack.title)).toContain('Hålet i isen')
})

// Skyldig, föremål, plats och motiv lottas fritt. Därför får texten inte nämna något av dem, och inte heller
// någon nisse. Alla uppgifter i larmet är sanna, så inga rykten.
it('nämner inget som kan lottas, inget läskigt och inga rykten', () => {
  const names = Object.values(NISSAR).map(nisse => nisse.namn)
  for (const pack of added) {
    const text = `${pack.title} ${pack.alarm}`
    expect(text, pack.story).not.toMatch(/lykt|lanter|bjällr|nyck|pepparkaksform|band|rosett|vant|filt|strump/i)
    // Hålet i isen säger var det hände (ägaren 2026-12-30): där är platsen given.
    if (pack.story !== 'ishal') expect(text, pack.story).not.toMatch(/torget|bibliotek|skog|stig|verkstad|sjö|kyrk|bastu|bageri|stall|julpost|mjöl|\bren(ar|en)/i)
    expect(text, pack.story).not.toMatch(/bråttom|\bbus|kompis|hjälp|nyfik|överrask|rädd|\barg|missförst|bagaren|postbudet|snickaren/i)
    expect(text, pack.story).not.toMatch(/mord|\bdöd|blod|kniv|vapen|skrik|spöke|monster|farlig|brinn/i)
    expect(text, pack.story).not.toMatch(/rykte|sägs|lär ha|kanske|tror/i)
    for (const name of names) expect(text, `${pack.story}: ${name}`).not.toMatch(new RegExp(`(?<![\\p{L}])${name}(?![\\p{L}])`, 'u'))
    expect(pack.alarm.length, pack.story).toBeLessThanOrEqual(110)
  }
})

it('går att lösa i varje mysterium, med vad som än lottas', () => {
  for (const pack of family) {
    for (let seed = 0; seed < 10; seed++) {
      let state = seed + 1
      const draw = (size: number) => (state = (state * 48271) % 2147483647) % size
      const result = createMystery({ ...sampleCatalogue, packs: [pack] }, { tone: 'family', profiles }, draw)
      expect(result.ok ? result.mystery.story : result.rule, pack.story).toBe(pack.story)
    }
  }
})

it('har ett eget berättarklipp för varje mysterium och bybo, med samma text som på skärmen', () => {
  const manuscript = narrationManuscript()
  for (const pack of sampleCatalogue.packs) for (const reporter of pack.villagers) {
    expect(manuscript[larmId(reporter, pack.story)]).toBe(alarmText(reporter, pack.alarm))
  }
})

// #1275: hela lösningen, vem, vad, var och varför, hör till mysteriet (ägaren 2026-12-30).
const ITEMS: Record<string, RegExp> = { lykta: /lykt/i, 'bjällra': /bjällr/i, nyckel: /nyck/i, pepparkaksform: /pepparkaksform/i,
  'rött band': /band/i, vante: /vant/i, filt: /filt/i, strumpa: /strump/i }
const PLACES: Record<string, RegExp> = { torget: /torg/i, 'gamla biblioteket': /bibliotek/i, skogsstigen: /skogsstig/i, verkstaden: /verkstad/i,
  'frusna sjön': /sjön/i, kyrkan: /kyrkan/i, bastun: /bastu/i, pepparkaksbageriet: /pepparkaksbageriet/i, stallet: /stallet/i, julpostkontoret: /julpostkontor/i }

it('har en fast lösning i varje mysterium: varje nisse skyldig i ett, och vad, var och varför jämnt spridda', () => {
  const count = (values: string[]) => Object.values(values.reduce<Record<string, number>>((all, v) => ({ ...all, [v]: (all[v] ?? 0) + 1 }), {}))
  for (const pack of family) {
    expect(NISSE_IDS).toContain(pack.answer!.culprit)
    expect(pack.items).toContain(pack.answer!.item)
    expect(pack.places).toContain(pack.answer!.place)
    expect(pack.motives).toContain(pack.answer!.motive)
  }
  expect(new Set(family.map(pack => pack.answer!.culprit)).size).toBe(NISSE_IDS.length)
  for (const [field, size] of [['item', 8], ['place', 10], ['motive', 10]] as const) {
    const counts = count(family.map(pack => pack.answer![field]))
    expect(counts, field).toHaveLength(size)
    expect(Math.min(...counts), field).toBeGreaterThanOrEqual(2)
    expect(Math.max(...counts), field).toBeLessThanOrEqual(4)
  }
})

it('lottar ingenting i lösningen', () => {
  let state = 7
  const draw = (size: number) => (state = (state * 48271) % 2147483647) % size
  for (const pack of family) for (let run = 0; run < 5; run++) {
    const result = createMystery({ ...sampleCatalogue, packs: [pack] }, { tone: 'family', profiles }, draw)
    if (!result.ok) throw new Error(`${pack.story}: ${result.rule}`)
    expect(result.mystery.solution).toEqual(pack.answer)
  }
})

it('larmet säger varken vad eller varför', () => {
  for (const pack of family) {
    expect(pack.alarm, pack.story).not.toMatch(ITEMS[pack.answer!.item]!)
    expect(pack.alarm.toLowerCase()).not.toContain(pack.answer!.motive.toLowerCase())
  }
})

it('har en förklaring för varje mysterium, om den skyldige, föremålet och platsen', () => {
  for (const pack of family) {
    const { culprit, item, place } = pack.answer!
    const told = explanation(pack.story, culprit)!
    expect(told, pack.story).toContain(NISSAR[culprit]!.namn)
    expect(told).not.toContain('{')
    expect(told, pack.story).toMatch(ITEMS[item]!)
    expect(told, pack.story).toMatch(PLACES[place]!)
    // Förklaringen är skriven för just den skyldige, så ingen annan får den.
    expect(explanation(pack.story, NISSE_IDS.find(id => id !== culprit)!)).toBeUndefined()
  }
})

it('spelar det valda mysteriet, och förklaringen visas först när någon har vunnit, bara på TV:n', () => {
  const players = ['a', 'b']
  const game = play(newGame(), { type: 'start', players, story: 'grot' })!
  expect(game.mystery!.story).toBe('grot')
  expect(play(newGame(), { type: 'start', players, story: 'finns-inte' })).toBeUndefined()
  const told = explanation('grot', game.mystery!.solution.culprit)!
  for (const recipient of [undefined, 'a']) expect(JSON.stringify(view(game, recipient))).not.toContain(told)
  const won: Game = { ...game, phase: 'final', winner: 'a' }
  expect(view(won).reveal!.story).toBe(told)
  expect(JSON.stringify(view(won, 'b'))).not.toContain(told)
})
