import { expect, it } from 'vitest'
import { graUtUteslutna, taEmotLedtradar } from './ledtradsbok'
import { misstankar, START } from './misstankar'
import { spelbok, type Lager } from './spelbokslager'

// Publikt gränssnitt (#1215, #949): vad en hörd ledtråd gör med telefonens anteckningar och misstankar.
function lager(): Lager {
  const data = new Map<string, string>()
  return { getItem: k => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: k => void data.delete(k) }
}
const forsta = { id: '0', text: 'Den skyldige har blont hår.', clip: 'ledtrad-x', out: { culprit: ['N02'] } }
const andra = { id: 'fri-N03', text: 'Det var inte Knäck.', clip: 'ledtrad-x', out: { culprit: ['N03'], place: ['torget'] } }
const listor = { culprit: ['N01', 'N02', 'N03'], item: ['lykta'], place: ['torget', 'bastun'], motive: ['Blev arg'] }

// Ägaren 2026-12-31 (#1393): ledtrådarna står bara i listan med ljudknappar. Anteckningsfältet är spelarens eget.
it.each([false, true])('en hörd ledtråd rör aldrig spelarens egna anteckningar (barn: %s)', barn => {
  const l = lager()
  taEmotLedtradar(l, 'r', [forsta], barn, listor)
  expect(spelbok(l, 'r').las()).toBe('')
  spelbok(l, 'r').skriv('• Fråga Kim')
  taEmotLedtradar(l, 'r', [forsta, andra], barn, listor)
  expect(spelbok(l, 'r').las()).toBe('• Fråga Kim')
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

// #1303 (ägaren 2026-12-30): i vuxenläget sätter man misstankegraderna själv.
it('i vuxenläget är misstankegraderna oförändrade', () => {
  const l = lager()
  const bok = misstankar(l, 'r')
  bok.satt(0, 5, 'culprit')
  expect(taEmotLedtradar(l, 'r', [forsta, andra], false, listor)).toBe(false)
  expect(bok.las(3, 'culprit')).toEqual([5, START, START])
  expect(bok.las(2, 'place')).toEqual([START, START])
})

it('för barn gråas det uteslutna', () => {
  const l = lager()
  expect(taEmotLedtradar(l, 'r', [andra], true, listor)).toBe(true)
  expect(misstankar(l, 'r').las(2, 'place')).toEqual([0, START])
})
