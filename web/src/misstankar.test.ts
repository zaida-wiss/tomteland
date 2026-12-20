import { describe, expect, test } from 'vitest'
import { misstankar, NIVAER } from './misstankar'
import type { Lager } from './spelbok'

// Publikt gränssnitt som testas: misstankar(lager, rum) ger las/satt/rensa för spelarens privata bedömning av varje nisse.
// Alla börjar neutrala. Strykning (utesluten) och tre misstankenivåer är spelarens egna bedömningar, bara i telefonen.
function minneslager(): Lager & { data: Map<string, string> } {
  const data = new Map<string, string>()
  return { data, getItem: k => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: k => void data.delete(k) }
}

describe('misstankar', () => {
  test('alla nissar börjar neutrala och nivåerna är utesluten, neutral och tre misstankenivåer', () => {
    const bok = misstankar(minneslager(), 'rum1')
    expect(bok.las(3)).toEqual([0, 0, 0])
    expect(NIVAER.map(n => n.varde)).toEqual([-1, 0, 1, 2, 3])
  })

  test('flera nissar kan stå på samma nivå och bedömningen sparas per rum', () => {
    const lager = minneslager()
    const bok = misstankar(lager, 'rum1')
    bok.satt(0, 2); bok.satt(1, 2); bok.satt(2, -1)
    expect(misstankar(lager, 'rum1').las(3)).toEqual([2, 2, -1])
    expect(misstankar(lager, 'rum2').las(3)).toEqual([0, 0, 0])
  })

  test('att sätta tillbaka neutral tar bort markeringen, och rensa tömmer lagret', () => {
    const lager = minneslager()
    const bok = misstankar(lager, 'rum1')
    bok.satt(1, 3); bok.satt(1, 0)
    expect(lager.data.size).toBe(0)
    bok.satt(0, 1); bok.rensa()
    expect(lager.data.size).toBe(0)
  })

  test('ogiltiga nivåer och trasig sparad data ignoreras, och ett trasigt lager stoppar inte spelet', () => {
    const lager = minneslager()
    const bok = misstankar(lager, 'rum1')
    bok.satt(0, 9); bok.satt(-1, 1); bok.satt(1.5, 1)
    expect(bok.las(2)).toEqual([0, 0])
    lager.setItem('tomteland:misstankar:rum1', '{trasigt')
    expect(bok.las(2)).toEqual([0, 0])
    lager.setItem('tomteland:misstankar:rum1', JSON.stringify({ 0: 7, 1: 2 }))
    expect(bok.las(2)).toEqual([0, 2])
    const trasigt: Lager = { getItem: () => { throw new Error('av') }, setItem: () => { throw new Error('av') }, removeItem: () => { throw new Error('av') } }
    const trasig = misstankar(trasigt, 'rum1')
    expect(trasig.las(2)).toEqual([0, 0])
    expect(() => { trasig.satt(0, 1); trasig.rensa() }).not.toThrow()
  })
})
