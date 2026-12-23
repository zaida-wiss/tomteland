import { expect, it } from 'vitest'
import { start, step, type CallState } from './callSequence'

// #323: ringer tills man svarar. Svar → 2 s paus → småljud → 1 s → meddelandet väntar på "Jag är redo".
function ringing(): CallState { return start() }

it('ringer tills spelaren svarar, hur länge det än pågår', () => {
  let s = ringing()
  s = step(s, { type: 'tick', ms: 60_000 })
  expect(s.phase).toBe('ringing')
  expect(s.cued).toBe(false)
})

it('den röda luren gör ingenting', () => {
  const s = ringing()
  expect(step(s, { type: 'decline' })).toEqual(s)
})

it('efter svar: 2 s paus, sedan småljud, sedan 1 s till meddelandet', () => {
  let s = step(ringing(), { type: 'answer' })
  s = step(s, { type: 'tick', ms: 1999 })
  expect(s.phase).toBe('answered')
  expect(s.cued).toBe(false)
  s = step(s, { type: 'tick', ms: 1 })
  expect(s.cued).toBe(true)
  s = step(s, { type: 'tick', ms: 999 })
  expect(s.phase).toBe('answered')
  s = step(s, { type: 'tick', ms: 1 })
  expect(s.phase).toBe('waiting')
})

it('meddelandet visas som text först efter Jag är redo', () => {
  let s = step(ringing(), { type: 'answer' })
  s = step(s, { type: 'tick', ms: 3000 })
  expect(s.phase).toBe('waiting')
  expect(step(s, { type: 'tick', ms: 60_000 }).phase).toBe('waiting')
  s = step(s, { type: 'ready' })
  expect(s.phase).toBe('message')
})

it('Jag är redo går inte före svaret', () => {
  expect(step(ringing(), { type: 'ready' }).phase).toBe('ringing')
})
