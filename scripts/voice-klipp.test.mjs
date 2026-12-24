import { expect, it } from 'vitest'
import { behoverSkapas } from './voice-klipp.mjs'

it('skapar ett klipp som saknas', () => {
  expect(behoverSkapas(false, 'Åka pulka', 'Åka pulka')).toBe(true)
})

it('skapar om ett klipp som lästes in från en annan text eller en okänd text', () => {
  expect(behoverSkapas(true, 'Åka pulka', 'Skotta snö')).toBe(true)
  expect(behoverSkapas(true, undefined, 'Skotta snö')).toBe(true)
})

it('behåller ett klipp som stämmer med sin text', () => {
  expect(behoverSkapas(true, 'Skotta snö', 'Skotta snö')).toBe(false)
})
