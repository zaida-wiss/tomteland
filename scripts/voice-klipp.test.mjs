import { expect, it } from 'vitest'
import { behoverSkapas, klippfil } from './voice-klipp.mjs'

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

// #888: charadklippens lista får bara innehålla charadklipp. Övriga nisseklipp har en egen lista.
it('skriver charadklipp och övriga nisseklipp i varsin lista', () => {
  expect(klippfil('charad-uppdrag-1')).toBe('charad-klipp.json')
  for (const id of ['bokstavsgroten-hjalp', 'anonymt-tips-prov-1', 'saker-1-vuxen']) expect(klippfil(id)).toBe('nisse-klipp.json')
})

// #946: berättarens händelsetexter spåras för sig, så att ett klipp skapas om när texten ändras.
it('skriver berättarens klipp i en egen lista', () => {
  expect(klippfil('berattare-larm-postbudet-theft')).toBe('berattare-klipp.json')
})
