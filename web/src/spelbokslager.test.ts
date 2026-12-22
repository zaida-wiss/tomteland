import { describe, expect, test } from 'vitest'
import { spelbok, type Lager } from './spelbokslager'

// Publikt gränssnitt som testas: spelbok(lager, rum) ger läs/skriv/rensa för spelarens privata anteckningar.
// Anteckningarna bor bara i telefonens lager och är skilda per rum.
function minneslager(): Lager & { data: Map<string, string> } {
  const data = new Map<string, string>()
  return { data, getItem: k => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: k => void data.delete(k) }
}

describe('spelbok', () => {
  test('sparar och läser anteckningar för rummet', () => {
    const lager = minneslager()
    const bok = spelbok(lager, 'rum1')
    expect(bok.las()).toBe('')
    bok.skriv('Bagaren hade mjöl på handen')
    expect(spelbok(lager, 'rum1').las()).toBe('Bagaren hade mjöl på handen')
  })

  test('anteckningarna är skilda mellan rum och kan rensas', () => {
    const lager = minneslager()
    spelbok(lager, 'rum1').skriv('hemligt')
    expect(spelbok(lager, 'rum2').las()).toBe('')
    spelbok(lager, 'rum1').rensa()
    expect(spelbok(lager, 'rum1').las()).toBe('')
    expect(lager.data.size).toBe(0)
  })

  test('tomt skriver tar bort nyckeln, och ett lager som kastar fel stoppar inte spelet', () => {
    const lager = minneslager()
    const bok = spelbok(lager, 'rum1')
    bok.skriv('x'); bok.skriv('')
    expect(lager.data.size).toBe(0)
    const trasigt: Lager = { getItem: () => { throw new Error('av') }, setItem: () => { throw new Error('av') }, removeItem: () => { throw new Error('av') } }
    const trasig = spelbok(trasigt, 'rum1')
    expect(trasig.las()).toBe('')
    expect(() => { trasig.skriv('a'); trasig.rensa() }).not.toThrow()
  })
})
