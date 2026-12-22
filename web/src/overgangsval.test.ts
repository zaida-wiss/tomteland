import { describe, expect, test } from 'vitest'
import { overgangFor } from './overgangsval'

// Publikt gränssnitt som testas: overgangFor(förra fasen, nya fasen) -> vilken av alvens övergångsfilmer som spelas på TV:n,
// eller undefined när ingen film ska spelas.
//   'snurr'    = alven snurrar och blinkar (finalen börjar; i introt pratar alven själv)
//   'vandring' = alven går förbi med lyktan (mellan rundorna)
// Aldrig vid första visningen (till exempel när sidan laddas om mitt i spelet).
describe('overgangFor', () => {
  test('snurr när finalen börjar, men ingen film när introt börjar eftersom alven då pratar själv', () => {
    expect(overgangFor('lobby', 'intro')).toBeUndefined()
    expect(overgangFor('round-10', 'final')).toBe('snurr')
  })

  test('vandring när en runda börjar', () => {
    expect(overgangFor('intro', 'round-2')).toBe('vandring')
    expect(overgangFor('round-2', 'round-3')).toBe('vandring')
    expect(overgangFor('round-9', 'round-10')).toBe('vandring')
  })

  test('ingen film vid första visningen, utan fasändring eller vid okänd fas', () => {
    expect(overgangFor(undefined, 'intro')).toBeUndefined()
    expect(overgangFor(undefined, 'final')).toBeUndefined()
    expect(overgangFor('intro', 'intro')).toBeUndefined()
    expect(overgangFor('lobby', undefined)).toBeUndefined()
    expect(overgangFor('final', 'lobby')).toBeUndefined()
  })
})
