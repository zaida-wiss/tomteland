import { expect, it } from 'vitest'
import { antecknaLedtradar, graUtUteslutna } from './ledtradsbok'
import { misstankar, START } from './misstankar'
import { spelbok, type Lager } from './spelbokslager'

// Publikt gränssnitt (#1215, #949): vad en hörd ledtråd gör med telefonens anteckningar och misstankar.
function lager(): Lager {
  const data = new Map<string, string>()
  return { getItem: k => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: k => void data.delete(k) }
}
const forsta = { id: '0', text: 'Den skyldige har blont hår.', out: { culprit: ['N02'] } }
const andra = { id: 'fri-N03', text: 'Det var inte Knäck.', out: { culprit: ['N03'], place: ['torget'] } }
const listor = { culprit: ['N01', 'N02', 'N03'], item: ['lykta'], place: ['torget', 'bastun'], motive: ['Blev arg'] }

it('varje hörd ledtråd blir en egen punkt under det spelaren själv har skrivit, en gång', () => {
  const l = lager()
  spelbok(l, 'r').skriv('• Fråga Kim')
  expect(antecknaLedtradar(l, 'r', [forsta])).toBe('• Fråga Kim\n• Den skyldige har blont hår.')
  expect(antecknaLedtradar(l, 'r', [forsta])).toBeUndefined()
  expect(antecknaLedtradar(l, 'r', [forsta, andra])).toBe('• Fråga Kim\n• Den skyldige har blont hår.\n• Det var inte Knäck.')
})

it('en raderad punkt kommer inte tillbaka, men samma nummer i ett nytt spel antecknas', () => {
  const l = lager()
  antecknaLedtradar(l, 'r', [forsta])
  spelbok(l, 'r').skriv('')
  expect(antecknaLedtradar(l, 'r', [forsta])).toBeUndefined()
  expect(antecknaLedtradar(l, 'r', [{ ...forsta, text: 'Den skyldige har rött hår.' }])).toBe('• Den skyldige har rött hår.')
})

it('det uteslutna gråas, och barnets egen ändring efteråt står kvar', () => {
  const l = lager()
  const bok = misstankar(l, 'r')
  expect(graUtUteslutna(l, 'r', [forsta, andra], listor)).toBe(true)
  expect(bok.las(3, 'culprit')).toEqual([START, 0, 0])
  expect(bok.las(2, 'place')).toEqual([0, START])
  bok.satt(1, 4, 'culprit')
  expect(graUtUteslutna(l, 'r', [forsta, andra], listor)).toBe(false)
  expect(bok.las(3, 'culprit')).toEqual([START, 4, 0])
})

it('väntar med en ledtråd tills listorna finns', () => {
  const l = lager()
  expect(graUtUteslutna(l, 'r', [andra], { ...listor, place: [] })).toBe(false)
  expect(graUtUteslutna(l, 'r', [andra], listor)).toBe(true)
})
