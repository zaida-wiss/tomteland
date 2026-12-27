import { describe, expect, test } from 'vitest'
import { punkta, skrivPunkter, spelbok, type Lager } from './spelbokslager'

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

// #847: anteckningarna är en punktlista. Publikt gränssnitt: punkta(text) visar varje rad som en punkt,
// skrivPunkter(värde, markör, raderar) ger text och markör efter en ändring i fältet.
describe('punktlista', () => {
  test('varje rad blir en punkt, även tidigare sparade anteckningar, utan dubbla punkter', () => {
    expect(punkta('Kakburken var tom\n• Gröna vantar')).toBe('• Kakburken var tom\n• Gröna vantar')
    expect(punkta('')).toBe('')
  })

  test('första tecknet och Enter ger en punkt, och markören hamnar efter den', () => {
    expect(skrivPunkter('a', 1, false)).toEqual({ text: '• a', markor: 3 })
    expect(skrivPunkter('• a\n', 4, false)).toEqual({ text: '• a\n• ', markor: 6 })
    expect(skrivPunkter('• ab\ncd', 5, false)).toEqual({ text: '• ab\n• cd', markor: 7 })
  })

  test('radering tar bort en tom punkt, slår ihop rader och tömmer fältet', () => {
    expect(skrivPunkter('• a\n•', 5, true)).toEqual({ text: '• a', markor: 3 })
    expect(skrivPunkter('• a\n•b', 5, true)).toEqual({ text: '• ab', markor: 3 })
    expect(skrivPunkter('•', 1, true)).toEqual({ text: '', markor: 0 })
  })
})
