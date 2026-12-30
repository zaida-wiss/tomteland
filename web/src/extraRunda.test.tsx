import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { gissaLage } from './gissalage'
import { Slutgissning } from './Slutgissning'

// #312: köpta gissningar efter en final utan rätt svar.
const options = { culprit: ['N01'], item: ['a'], place: ['b'], motive: ['c'] }
const html = (me: object, price?: number) => renderToStaticMarkup(
  <Slutgissning me={me as never} price={price} profiles={[]} send={() => {}} />)

it('säger vad en ny gissning kostar', () => {
  expect(html({ attemptsLeft: 1, sealed: false, options }, 100)).toContain('100 tomtepengar')
  expect(html({ attemptsLeft: 1, sealed: false, options })).not.toContain('tomtepengar')
})

it('säger varför den som inte har råd inte kan köpa', () => {
  expect(html({ attemptsLeft: 0, sealed: false }, 100)).toContain('En gissning kostar 100 tomtepengar. Du har inte råd den här gången.')
  expect(html({ attemptsLeft: 0, sealed: false })).toContain('Inga försök kvar')
})

it('gissningssymbolen säger att man köper efter minispelet under de extra minispelen', () => {
  expect(gissaLage({ extra: true, guessOpen: false } as unknown as GameView, false))
    .toEqual({ open: false, explanation: 'Köp en ny gissning efter minispelet' })
})
