import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { AuktionMobil, AuktionTv } from './Auktion'

type Auction = NonNullable<GameView['auction']>
const names = ['Mjölkmustaschmannen', 'Pepparkaksmästaren', 'Vintermustaschmannen', 'Midvintermörkret']
const open: Auction = { items: ['reveal', 'hacker'], resolved: false, acted: [1], me: { balance: 7, passed: false } }

// #491: mobilen visar bara det egna budet. Ett bud, eller ett avstående, lämnar inga val kvar.
it('mobilen visar varje sak, ett belopp som högst är det man har, och att man kan avstå', () => {
  const html = renderToStaticMarkup(<AuktionMobil auction={open} send={() => {}} pass={() => {}} />)
  expect(html).toContain('Avslöja uppdrag')
  expect(html).toContain('Hacker')
  expect(html).toContain('max="7"')
  expect(html).toContain('min="1"')
  expect(html).toContain('Avstå')
})

it('efter ett bud visas det egna budet och inga fler val', () => {
  const bid = { ...open, me: { balance: 7, passed: false, bid: { kind: 'hacker' as const, amount: 3 } } }
  const html = renderToStaticMarkup(<AuktionMobil auction={bid} send={() => {}} pass={() => {}} />)
  expect(html).toContain('Ditt bud: Hacker, 3')
  expect(html).toContain('Väntar på de andra')
  expect(html).not.toContain('Avstå')
  expect(html).not.toContain('max="7"')
})

it('efter att man avstått visas det, utan val', () => {
  const passed = { ...open, me: { balance: 7, passed: true } }
  const html = renderToStaticMarkup(<AuktionMobil auction={passed} send={() => {}} pass={() => {}} />)
  expect(html).toContain('Du avstod')
  expect(html).not.toContain('Avstå')
})

// #491: TV:n visar vilka som har bjudit eller avstått, men inga bud förrän alla är klara.
it('TV:n visar vilka platser som har agerat, men inga bud', () => {
  const html = renderToStaticMarkup(<AuktionTv auction={open} names={names} />)
  expect(html).toContain('Nisseauktion')
  expect(html).toContain('Avslöja uppdrag')
  expect(html).toContain('Mjölkmustaschmannen')
  expect(html).toContain('1 av 4')
  expect(html).not.toContain('Vinnare')
  expect(html).not.toContain('Pepparkaksmästaren')
})

// #491: efter auktionen visas varje bud, vem som vann och vad det kostade. Texten bär betydelsen, inte färgen.
it('TV:n visar buden och vem som vann när alla är klara', () => {
  const results = [
    { seat: 1, kind: 'hacker' as const, amount: 5, won: true },
    { seat: 2, kind: 'hacker' as const, amount: 3, won: false }
  ]
  const html = renderToStaticMarkup(<AuktionTv auction={{ ...open, acted: [1, 2], results }} names={names} />)
  expect(html).toContain('Mjölkmustaschmannen')
  expect(html).toContain('Pepparkaksmästaren')
  expect(html).toContain('vann för 5')
  expect(html).toContain('förlorade med 3')
})
