import { expect, it } from 'vitest'
import { callDelay, startBought, stepBought } from './boughtCallSequence'

// #217: nissen avvisar, ringer upp efter 1–10 slumpade sekunder, presenterar sig och ger ledtråden tre sekunder senare.
it('väntar mellan 1 och 10 sekunder', () => {
  expect(callDelay(() => 0)).toBe(1000)
  expect(callDelay(() => 0.999999)).toBe(10000)
})

it('avvisar först och ringer upp när väntan är slut', () => {
  let s = startBought(4000)
  expect(s.phase).toBe('declined')
  expect(stepBought(s, { type: 'answer' })).toEqual(s)
  s = stepBought(s, { type: 'tick', ms: 3999 })
  expect(s.phase).toBe('declined')
  s = stepBought(s, { type: 'tick', ms: 1 })
  expect(s.phase).toBe('ringing')
  expect(stepBought(s, { type: 'tick', ms: 60_000 }).phase).toBe('ringing')
})

it('ledtråden kommer tre sekunder efter svaret', () => {
  let s = stepBought(stepBought(startBought(1000), { type: 'tick', ms: 1000 }), { type: 'answer' })
  expect(s.phase).toBe('talking')
  s = stepBought(s, { type: 'tick', ms: 2999 })
  expect(s.phase).toBe('talking')
  expect(stepBought(s, { type: 'tick', ms: 1 }).phase).toBe('clue')
})
