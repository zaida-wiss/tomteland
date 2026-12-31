import { expect, it } from 'vitest'
import { misstankar } from './misstankar'
import { urBoken } from './urBoken'

// Ägaren 2026-12-31 (#1366): gissningens alternativ är en kopia ur misstankeboken.
const minne = () => {
  const data = new Map<string, string>()
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => { data.set(k, v) }, removeItem: (k: string) => { data.delete(k) } }
}
const options = { culprit: ['N01', 'N02', 'N03'], item: ['lykta', 'bjällra', 'säck'], place: ['verkstaden', 'stallet'], motive: ['Blev arg', 'Blev rädd'] }
const nissar = [{ id: 'N01', name: 'Kanel-Nisse' }, { id: 'N02', name: 'Gran-Nisse' }, { id: 'N03', name: 'Snö-Nisse' }]

it('sorterar varje kategori efter misstankegrad, och efter namnet inom samma grad', () => {
  const bok = misstankar(minne(), 'r')
  bok.satt(2, 5)
  bok.satt(2, 4, 'item')
  bok.satt(1, 1, 'place')
  expect(urBoken(options, bok, nissar)).toEqual({
    culprit: ['N03', 'N02', 'N01'], item: ['säck', 'bjällra', 'lykta'], place: ['verkstaden', 'stallet'], motive: ['Blev arg', 'Blev rädd']
  })
})

it('visar inte det som är bortkryssat', () => {
  const bok = misstankar(minne(), 'r')
  bok.satt(0, 0)
  bok.satt(0, 0, 'item')
  bok.satt(1, 0, 'motive')
  const kvar = urBoken(options, bok, nissar)
  expect(kvar.culprit).toEqual(['N02', 'N03'])
  expect(kvar.item).toEqual(['bjällra', 'säck'])
  expect(kvar.motive).toEqual(['Blev arg'])
})

it('visar hela kategorin när allt i den är bortkryssat, så att man inte fastnar', () => {
  const bok = misstankar(minne(), 'r')
  bok.satt(0, 0, 'motive')
  bok.satt(1, 0, 'motive')
  expect(urBoken(options, bok, nissar).motive).toEqual(['Blev arg', 'Blev rädd'])
})
