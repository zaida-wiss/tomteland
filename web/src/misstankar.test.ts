import { describe, expect, test } from 'vitest'
import { misstankar, sortera, GRADER } from './misstankar'
import type { Lager } from './spelbok'

// Publikt gränssnitt som testas: misstankar(lager, rum) ger las/satt/rensa för spelarens privata bedömning av varje nisse,
// och sortera(namn, grader) ger i vilken ordning nissarna visas. Alla börjar omarkerade (null).
// 0 betyder fri från misstanke, 1–5 är misstankegrader. Allt är spelarens egen bedömning, bara i telefonen.
function minneslager(): Lager & { data: Map<string, string> } {
  const data = new Map<string, string>()
  return { data, getItem: k => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: k => void data.delete(k) }
}

describe('misstankar', () => {
  test('alla nissar börjar omarkerade och graderna är 0 (fri) samt 1 till 5', () => {
    const bok = misstankar(minneslager(), 'rum1')
    expect(bok.las(3)).toEqual([null, null, null])
    expect(GRADER.map(g => g.varde)).toEqual([0, 1, 2, 3, 4, 5])
  })

  test('0 skiljs från omarkerad, flera nissar kan ha samma grad och bedömningen sparas per rum', () => {
    const lager = minneslager()
    const bok = misstankar(lager, 'rum1')
    bok.satt(0, 4); bok.satt(1, 4); bok.satt(2, 0)
    expect(misstankar(lager, 'rum1').las(3)).toEqual([4, 4, 0])
    expect(misstankar(lager, 'rum2').las(3)).toEqual([null, null, null])
  })

  test('att sätta null tar bort markeringen, och rensa tömmer lagret', () => {
    const lager = minneslager()
    const bok = misstankar(lager, 'rum1')
    bok.satt(1, 3); bok.satt(1, null)
    expect(lager.data.size).toBe(0)
    bok.satt(0, 1); bok.rensa()
    expect(lager.data.size).toBe(0)
  })

  test('ogiltiga värden och trasig sparad data ignoreras, och ett trasigt lager stoppar inte spelet', () => {
    const lager = minneslager()
    const bok = misstankar(lager, 'rum1')
    bok.satt(0, 9); bok.satt(-1, 1); bok.satt(1.5, 1); bok.satt(0, -1)
    expect(bok.las(2)).toEqual([null, null])
    lager.setItem('tomteland:misstankar:rum1', '{trasigt')
    expect(bok.las(2)).toEqual([null, null])
    lager.setItem('tomteland:misstankar:rum1', JSON.stringify({ 0: 7, 1: 2 }))
    expect(bok.las(2)).toEqual([null, 2])
    const trasigt: Lager = { getItem: () => { throw new Error('av') }, setItem: () => { throw new Error('av') }, removeItem: () => { throw new Error('av') } }
    const trasig = misstankar(trasigt, 'rum1')
    expect(trasig.las(2)).toEqual([null, null])
    expect(() => { trasig.satt(0, 1); trasig.rensa() }).not.toThrow()
  })
})

describe('sortera', () => {
  test('högst grad först och alfabetiskt inom samma grad, med omarkerade före fria (0)', () => {
    const namn = ['Östen', 'Åsa', 'Bo', 'Cia', 'Ada', 'Dan']
    const grader = [5, 5, 5, 0, null, 2]
    expect(sortera(namn, grader).map(i => namn[i])).toEqual(['Bo', 'Åsa', 'Östen', 'Dan', 'Ada', 'Cia'])
  })

  test('alla omarkerade ger ren alfabetisk ordning', () => {
    const namn = ['Cia', 'Ada', 'Bo']
    expect(sortera(namn, [null, null, null]).map(i => namn[i])).toEqual(['Ada', 'Bo', 'Cia'])
  })
})
