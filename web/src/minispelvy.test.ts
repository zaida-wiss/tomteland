import { describe, expect, it } from 'vitest'
import { minispelvy } from './minispelvy'
import type { GameView } from '@tomteland/shared'

const vy = (extra: object) => minispelvy({ phase: 'round-1', ...extra } as unknown as GameView)

describe('när TV:n visar ett minispel (ägaren 2026-12-28)', () => {
  it('gäller allt i Bara minispel utom lobbyn och menyn', () => {
    expect(vy({ mode: 'mini' })).toBe('plats')
    expect(vy({ mode: 'mini', menu: {} })).toBeUndefined()
    expect(vy({ mode: 'mini', phase: 'lobby' })).toBeUndefined()
  })

  it('gäller i berättelsen bara när ett minispel pågår eller visar sitt resultat', () => {
    expect(vy({})).toBeUndefined()
    for (const key of ['preparation', 'timing', 'sorting', 'reaction', 'bet', 'letters', 'parcel', 'minigame', 'drawing', 'wyr', 'result']) expect(vy({ [key]: {} }), key).toBe('plats')
  })

  it('ger skridskospelen sin egen bana, också före start', () => {
    expect(vy({ mode: 'mini', skating: {}, preparation: {} })).toBe('skridsko')
    expect(vy({ race: {} })).toBe('lopp')
    // Före start och på resultatet finns bara `bana` i vyn.
    expect(vy({ mode: 'mini', preparation: {}, bana: 'skridskor' })).toBe('skridsko')
    expect(vy({ mode: 'mini', result: {}, bana: 'skridskolopp' })).toBe('lopp')
  })
})
