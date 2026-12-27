import { describe, expect, it } from 'vitest'
import { uttal } from './uttal.mjs'

// Ägaren 2026-12-27: ”kön” ska låta som den man står i, inte som organet.
describe('uttal', () => {
  it('”kön” läses med hårt k, i ljudskrift', () => {
    expect(uttal('Någon åker före dig i kön på en pulka.')).toBe('Någon åker före dig i [[kˈøːn]] på en pulka.')
    expect(uttal('Gör kön till en lek')).toBe('Gör [[kˈøːn]] till en lek')
    expect(uttal('Kön är lång.')).toBe('[[kˈøːn]] är lång.')
  })

  it('andra ord lämnas orörda', () => {
    for (const text of ['Köket är varmt.', 'Vi går till kyrkan.', 'Skön eller kö?']) expect(uttal(text)).toBe(text)
  })
})
