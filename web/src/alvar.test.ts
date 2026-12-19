import { describe, expect, test } from 'vitest'
import { alvar, alvFor } from './alvar'

// Publikt gränssnitt som testas (beslutet 2026-12-19, "Fyra berättar-alvar", ärende #105):
//   alvar          -> de fyra berättar-alvarna: unika id, två kvinnliga och två manliga
//   alvFor(frö)    -> slumpar fram en alv ur ett frö (till exempel TV:ns spelnummer); samma frö ger alltid samma alv
describe('alvar', () => {
  test('fyra unika alvar: två kvinnliga och två manliga', () => {
    expect(alvar).toHaveLength(4)
    expect(new Set(alvar.map(alv => alv.id)).size).toBe(4)
    expect(alvar.filter(alv => alv.kon === 'kvinna')).toHaveLength(2)
    expect(alvar.filter(alv => alv.kon === 'man')).toHaveLength(2)
  })
})

describe('alvFor', () => {
  test('samma frö ger samma alv', () => {
    expect(alvFor('abc123')).toBe(alvFor('abc123'))
  })

  test('över många spel förekommer alla fyra alvar', () => {
    const seen = new Set<string>()
    for (let i = 0; i < 200; i++) seen.add(alvFor('spel-' + i).id)
    expect(seen.size).toBe(4)
  })

  test('saknat frö ger första alven i stället för att krascha', () => {
    expect(alvFor(undefined)).toBe(alvar[0])
    expect(alvFor('')).toBe(alvar[0])
  })
})
