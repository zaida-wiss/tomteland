import { expect, it } from 'vitest'
import { berattarlogg } from './berattarlogg'

// #346: detektivboken sparar allt berättaren sagt, i ordning, och finns kvar efter återanslutning.
function lager() {
  const data = new Map<string, string>()
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) }
}

it('sparar varje replik i ordning och dubblar inte en replik som kommer om igen direkt', () => {
  const l = lager()
  const bok = berattarlogg(l, 'rum1')
  bok.lagg('Välkomna till Tomteland.')
  bok.lagg('Välkomna till Tomteland.')
  bok.lagg('Aha. Nu börjar det roliga.')
  expect(bok.las()).toEqual(['Välkomna till Tomteland.', 'Aha. Nu börjar det roliga.'])
})

it('finns kvar efter återanslutning, men bara för samma rum', () => {
  const l = lager()
  berattarlogg(l, 'rum1').lagg('Välkomna till Tomteland.')
  expect(berattarlogg(l, 'rum1').las()).toEqual(['Välkomna till Tomteland.'])
  expect(berattarlogg(l, 'rum2').las()).toEqual([])
})

it('rensas när spelaren lämnar spelet, och bara för det rummet', () => {
  const l = lager()
  berattarlogg(l, 'rum1').lagg('Välkomna till Tomteland.')
  berattarlogg(l, 'rum2').lagg('Annat spel.')
  berattarlogg(l, 'rum1').rensa()
  expect(berattarlogg(l, 'rum1').las()).toEqual([])
  expect(berattarlogg(l, 'rum2').las()).toEqual(['Annat spel.'])
})
