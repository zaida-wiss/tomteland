import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { LOSNINGAR } from './losningar.js'
import { NISSAR, NISSE_IDS, NISSE_PLATSER } from './nisseTexter.js'
import { sampleCatalogue } from './story-blocks.js'

const doc = readFileSync(new URL('../../docs/design/NISSE_PERSONLIGHET.md', import.meta.url), 'utf8')
const rows = doc.split('\n').filter(line => /^\| N\d\d \|/.test(line)).map(line => line.split('|').slice(1, -1).map(cell => cell.trim()))
const platser = [...sampleCatalogue.packs[0]!.places]

// Ägaren 2026-12-30 (#901): varje nisse hör till en plats efter sin syssla, utan att mysteriet blir förutsägbart.
describe('nissarnas platser', () => {
  it('varje nisse har en plats i byn, tre per plats, och säger den i sin text', () => {
    expect(Object.keys(NISSE_PLATSER)).toEqual(NISSE_IDS)
    for (const plats of platser) expect(Object.values(NISSE_PLATSER).filter(p => p === plats), plats).toHaveLength(3)
    for (const [id, plats] of Object.entries(NISSE_PLATSER)) expect(NISSAR[id]!.text, id).toContain(plats)
  })

  it('platsen i specen är samma som i koden', () => {
    expect(Object.fromEntries(rows.map(row => [row[0], row[3]]))).toEqual(NISSE_PLATSER)
  })

  // Hemplatsen får inte peka ut vare sig platsen eller den skyldige: av ett steds tre mysterier har högst ett en
  // skyldig som hör dit, och det händer ibland, så att man inte heller kan stryka dem som hör dit.
  it('den skyldiges plats säger inget om var det hände', () => {
    const lika = Object.values(LOSNINGAR).filter(([culprit, , place]) => NISSE_PLATSER[culprit] === place).map(([, , place]) => place)
    expect(lika.length).toBeGreaterThanOrEqual(3)
    expect(lika.length).toBeLessThanOrEqual(6)
    expect(new Set(lika).size).toBe(lika.length)
  })
})
