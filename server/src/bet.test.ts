import { expect, it } from 'vitest'
import { REWARD, drawPair, settle, type Attempt, type Pair } from './bet.js'

// Testgräns (#534): reglerna för en muntlig utmaning i Säker på det? Klockan är styrd och går från 1000 ms.
const pair = (n: number): Pair => ({
  adult: { text: `vuxen ${n}`, seconds: 30, hold: false },
  child: { text: `barn ${n}`, seconds: 30, hold: false }
})
const timed = (seconds: number | null, hold = false): Attempt => ({ version: 'adult', seconds, hold, startedAt: 1000 })
const SECOND = 1000

it('ger 50 tomtepengar när Stopp trycks före tidens slut, och 0 efter', () => {
  expect(REWARD).toBe(50)
  expect(settle(timed(30), { type: 'stop', now: 1000 + 30 * SECOND - 1 })).toMatchObject({ cleared: true, reward: 50 })
  expect(settle(timed(30), { type: 'stop', now: 1000 + 30 * SECOND })).toMatchObject({ cleared: false, reward: 0 })
  expect(settle(timed(30), { type: 'stop', now: 1000 + 31 * SECOND })).toMatchObject({ cleared: false, reward: 0 })
})

it('ger inget när tiden tar slut för en utmaning där man trycker på Stopp', () => {
  expect(settle(timed(30), { type: 'timeout', now: 1000 + 30 * SECOND })).toMatchObject({ cleared: false, reward: 0 })
})

it('är klarad när tiden tar slut för en utmaning man gör hela tiden, och inte om man trycker Jag missade', () => {
  expect(settle(timed(60, true), { type: 'timeout', now: 1000 + 60 * SECOND })).toMatchObject({ cleared: true, reward: 50 })
  expect(settle(timed(60, true), { type: 'missed', now: 1000 + 20 * SECOND })).toMatchObject({ cleared: false, reward: 0 })
})

it('ger 50 bara en gång, även vid dubbeltryck', () => {
  const once = settle(timed(30), { type: 'stop', now: 1000 + SECOND })!
  expect(settle(once, { type: 'stop', now: 1000 + 2 * SECOND })).toBeUndefined()
  expect(settle(once, { type: 'timeout', now: 1000 + 30 * SECOND })).toBeUndefined()
  expect(once.reward).toBe(50)
})

it('sånger har ingen klocka: Stopp före två minuter ger 50, och efter två minuter är den inte klarad', () => {
  expect(settle(timed(null), { type: 'stop', now: 1000 + 120 * SECOND - 1 })).toMatchObject({ cleared: true, reward: 50 })
  expect(settle(timed(null), { type: 'stop', now: 1000 + 120 * SECOND + 1 })).toMatchObject({ cleared: false, reward: 0 })
  expect(settle(timed(null), { type: 'timeout', now: 1000 + 120 * SECOND })).toMatchObject({ cleared: false, reward: 0 })
})

it('drar ett par som inte har kommit tidigare i spelet, och slutar när alla har kommit', () => {
  const pairs = [pair(1), pair(2), pair(3)]
  const random = () => 0
  expect(drawPair(pairs, [], random)).toBe(0)
  expect(drawPair(pairs, [0], random)).toBe(1)
  expect(drawPair(pairs, [0, 1], random)).toBe(2)
  expect(drawPair(pairs, [0, 1, 2], random)).toBeUndefined()
})

it('slumpar med det givna slumptalet och visar bara den version som spelaren har', () => {
  const pairs = [pair(1), pair(2), pair(3)]
  expect(drawPair(pairs, [], () => 0.99)).toBe(2)
  expect(pairs[0]!.child.text).toBe('barn 1')
})
