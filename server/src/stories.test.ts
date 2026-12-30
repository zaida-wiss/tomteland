import { expect, it } from 'vitest'
import { createMystery } from './mystery.js'
import { larmId, narrationManuscript } from './narration.js'
import { NISSAR } from './nisseTexter.js'
import { alarmText } from './presentation.js'
import { sampleCatalogue } from './story-blocks.js'

// Testgräns (#1265): katalogen, createMystery och berättarens manus. 21 nya barnvänliga mysterier utöver de två gamla.
const family = sampleCatalogue.packs.filter(pack => pack.tone === 'family')
const original = ['disappearance', 'theft']
const added = family.filter(pack => !original.includes(pack.story))
const profiles = [{ player: 'a' }, { player: 'b', child: true }, { player: 'c' }]

it('har 23 mysterier för familjen, med egen rubrik, och Hålet i isen bland dem', () => {
  expect(family).toHaveLength(23)
  expect(added).toHaveLength(21)
  for (const key of ['story', 'title', 'alarm', 'id'] as const) expect(new Set(family.map(pack => pack[key])).size, key).toBe(23)
  expect(added.map(pack => pack.title)).toContain('Hålet i isen')
})

// Skyldig, föremål, plats och motiv lottas fritt. Därför får texten inte nämna något av dem, och inte heller
// någon nisse. Alla uppgifter i larmet är sanna, så inga rykten.
it('nämner inget som kan lottas, inget läskigt och inga rykten', () => {
  const names = Object.values(NISSAR).map(nisse => nisse.namn)
  for (const pack of added) {
    const text = `${pack.title} ${pack.alarm}`
    expect(text, pack.story).not.toMatch(/lykt|lanter|bjällr|nyck|pepparkaksform|band|rosett|vant|filt|strump/i)
    expect(text, pack.story).not.toMatch(/torget|bibliotek|skog|stig|verkstad|sjö|kyrk|bastu|bageri|stall|julpost|mjöl|\bren(ar|en)/i)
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
