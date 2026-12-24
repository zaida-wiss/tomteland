import { describe, expect, test } from 'vitest'
import { misstankar, sortera, GRADER } from './misstankar'
import type { Lager } from './spelbokslager'

// Publikt gränssnitt som testas: misstankar(lager, rum) ger las/satt/rensa för spelarens privata bedömning av varje nisse,
// och sortera(namn, grader) ger i vilken ordning nissarna visas. Alla börjar på grad 3 (ägaren).
// 0 betyder fri från misstanke, 1–5 är misstankegrader. Allt är spelarens egen bedömning, bara i telefonen.
function minneslager(): Lager & { data: Map<string, string> } {
  const data = new Map<string, string>()
  return { data, getItem: k => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: k => void data.delete(k) }
}

describe('misstankar', () => {
  test('alla nissar börjar på grad 3 och graderna är 0 (fri) samt 1 till 5', () => {
    const bok = misstankar(minneslager(), 'rum1')
    expect(bok.las(3)).toEqual([3, 3, 3])
    expect(GRADER.map(g => g.varde)).toEqual([0, 1, 2, 3, 4, 5])
  })

  test('flera nissar kan ha samma grad och bedömningen sparas per rum', () => {
    const lager = minneslager()
    const bok = misstankar(lager, 'rum1')
    bok.satt(0, 4); bok.satt(1, 4); bok.satt(2, 0)
    expect(misstankar(lager, 'rum1').las(3)).toEqual([4, 4, 0])
    expect(misstankar(lager, 'rum2').las(3)).toEqual([3, 3, 3])
  })

  test('att sätta tillbaka grad 3 tar bort markeringen, och rensa tömmer lagret', () => {
    const lager = minneslager()
    const bok = misstankar(lager, 'rum1')
    bok.satt(1, 5); bok.satt(1, 3)
    expect(lager.data.size).toBe(0)
    bok.satt(0, 1); bok.rensa()
    expect(lager.data.size).toBe(0)
  })

  test('ogiltiga värden och trasig sparad data ignoreras, och ett trasigt lager stoppar inte spelet', () => {
    const lager = minneslager()
    const bok = misstankar(lager, 'rum1')
    bok.satt(0, 9); bok.satt(-1, 1); bok.satt(1.5, 1); bok.satt(0, -1)
    expect(bok.las(2)).toEqual([3, 3])
    lager.setItem('tomteland:misstankar:rum1', '{trasigt')
    expect(bok.las(2)).toEqual([3, 3])
    lager.setItem('tomteland:misstankar:rum1', JSON.stringify({ 0: 7, 1: 2 }))
    expect(bok.las(2)).toEqual([3, 2])
    const trasigt: Lager = { getItem: () => { throw new Error('av') }, setItem: () => { throw new Error('av') }, removeItem: () => { throw new Error('av') } }
    const trasig = misstankar(trasigt, 'rum1')
    expect(trasig.las(2)).toEqual([3, 3])
    expect(() => { trasig.satt(0, 1); trasig.rensa() }).not.toThrow()
  })
})

// #576: samma bok för föremål, plats och motiv. Kategorin är sista argumentet till las och satt, och är nissarna när den saknas.
describe('fyra kategorier', () => {
  test('en grad på ett föremål ändrar inte nissen på samma plats i listan', () => {
    const lager = minneslager()
    const bok = misstankar(lager, 'rum1')
    bok.satt(1, 5, 'item')
    expect(misstankar(lager, 'rum1').las(2, 'item')).toEqual([3, 5])
    for (const kategori of ['culprit', 'place', 'motive'] as const) expect(bok.las(2, kategori)).toEqual([3, 3])
    expect(bok.las(2)).toEqual([3, 3])
  })

  test('redan sparade grader för nissar finns kvar när andra kategorier får grader', () => {
    const lager = minneslager()
    lager.setItem('tomteland:misstankar:rum1', JSON.stringify({ 0: 5, 2: 0 }))
    const bok = misstankar(lager, 'rum1')
    expect(bok.las(3)).toEqual([5, 3, 0])
    bok.satt(0, 1, 'place')
    expect(bok.las(3)).toEqual([5, 3, 0])
    expect(bok.las(1, 'place')).toEqual([1])
  })

  test('grad 3 överallt lämnar inget kvar, och rensa tar alla kategorier', () => {
    const lager = minneslager()
    const bok = misstankar(lager, 'rum1')
    bok.satt(0, 5, 'motive'); bok.satt(0, 3, 'motive')
    expect(lager.data.size).toBe(0)
    bok.satt(0, 5); bok.satt(0, 1, 'motive'); bok.rensa()
    expect(lager.data.size).toBe(0)
  })

  test('trasig sparad kategori ignoreras och går att skriva över', () => {
    const lager = minneslager()
    lager.setItem('tomteland:misstankar:rum1', JSON.stringify({ 0: 4, item: 7, place: null, motive: { 0: 9 } }))
    const bok = misstankar(lager, 'rum1')
    for (const kategori of ['item', 'place', 'motive'] as const) expect(bok.las(1, kategori)).toEqual([3])
    bok.satt(0, 2, 'item')
    expect(bok.las(1, 'item')).toEqual([2])
    expect(bok.las(1)).toEqual([4])
  })
})

describe('sortera', () => {
  test('högst grad först och alfabetiskt inom samma grad, med fria (0) sist', () => {
    const namn = ['Östen', 'Åsa', 'Bo', 'Cia', 'Ada', 'Dan']
    const grader = [5, 5, 5, 0, 3, 2]
    expect(sortera(namn, grader).map(i => namn[i])).toEqual(['Bo', 'Åsa', 'Östen', 'Ada', 'Dan', 'Cia'])
  })

  test('alla på samma grad ger ren alfabetisk ordning', () => {
    const namn = ['Cia', 'Ada', 'Bo']
    expect(sortera(namn, [3, 3, 3]).map(i => namn[i])).toEqual(['Ada', 'Bo', 'Cia'])
  })
})
