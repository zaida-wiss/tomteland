import { describe, expect, it } from 'vitest'
import { ALLERGIES, allergyRows, saidInCall } from './allergies.js'
import { callManuscript } from './callClips.js'

// #1148, ägaren 2026-12-30: nötter 3, mjölk 2, pälsdjur 2, saffran, gran och glitter 1 var. 20 utan allergi.
describe('allergierna', () => {
  it('delas ut på 10 av 30 i den godkända fördelningen', () => {
    const rows = allergyRows()
    expect(rows).toHaveLength(30)
    const count: Record<string, number> = {}
    for (const row of rows) count[row ?? 'ingen'] = (count[row ?? 'ingen'] ?? 0) + 1
    expect(count).toEqual({ notter: 3, mjolk: 2, palsdjur: 2, saffran: 1, gran: 1, glitter: 1, ingen: 20 })
  })

  it('sägs av nissen själv i samtalet, med samma ord som klippet', () => {
    const villagers = [{ id: 'N01', allergy: 'notter' as const }, { id: 'N02' }]
    expect(saidInCall(villagers, 'N01')).toEqual({ text: 'Jag tål inte nötter.', clip: 'samtal-allergi-notter' })
    expect(saidInCall(villagers, 'N02')).toBeUndefined()
    expect(saidInCall(undefined, 'N01')).toBeUndefined()
    for (const [id, { said }] of Object.entries(ALLERGIES)) expect(callManuscript()[`samtal-allergi-${id}`]).toBe(said)
  })

  it('ett sparat spel med det gamla ja eller nej säger ingenting', () => {
    expect(saidInCall([{ id: 'N01', allergy: true }], 'N01')).toBeUndefined()
  })
})
