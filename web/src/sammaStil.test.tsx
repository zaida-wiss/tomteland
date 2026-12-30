import { expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { AuktionMobil, AuktionTv } from './Auktion'
import { CallView } from './AnonymousCall'
import { BoughtCallView, CallShop } from './BoughtCall'
import { FinalClock } from './Slutgissning'
import { Wait } from './Wait'

// #1283, ägaren 2026-12-30: samma moment ser likadant ut var det än dyker upp. Reglerna står i designsystemet, ”Samma moment, samma utseende”.
type Auction = NonNullable<GameView['auction']>
const names = ['Kanel', 'Gran']
const open: Auction = { items: ['reveal', 'hacker'], resolved: false, acted: [], me: { balance: 7, passed: false } }
const nothing = () => {}
const mobil = (auction: Auction) => renderToStaticMarkup(<AuktionMobil auction={auction} send={nothing} pass={nothing} raise={nothing} />)
const tv = (auction: Auction) => renderToStaticMarkup(<AuktionTv auction={auction} names={names} />)
const war = (leading: boolean): Auction => ({ ...open, me: { balance: 7, passed: false, bid: { kind: 'hacker', amount: 3 }, war: { high: 3, leading, remaining: 8000 } } })

it.each([
  ['väljer sak', mobil(open)],
  ['har bjudit', mobil({ ...open, me: { balance: 7, passed: false, bid: { kind: 'hacker', amount: 3 } } })],
  ['har avstått', mobil({ ...open, me: { balance: 7, passed: true } })],
  ['höjer', mobil(war(false))],
  ['leder', mobil(war(true))],
  ['TV:n före buden', tv(open)],
  ['TV:n med buden', tv({ ...open, results: [{ seat: 1, kind: 'hacker', amount: 5, won: true }] })]
])('auktionen har samma uppbyggnad när man %s', (_, html) => {
  expect(html).toMatch(/class="auktion [^"]*moment"/)
  expect(html).toMatch(/<h2[^>]*>Nisseauktion<\/h2>/)
})

it('detektivstugan har samma uppbyggnad som auktionen: momentets namn som rubrik', () => {
  const html = renderToStaticMarkup(<Wait wait={{ after: true, remaining: 61000 }} />)
  expect(html).toMatch(/class="[^"]*moment"><h2>Detektivstugan<\/h2>/)
})

const tidKvar = (text: string) => `<span role="timer" class="tid-kvar"><span aria-hidden="true">⌛</span> ${text} kvar</span>`

it('tiden som är kvar skrivs likadant i auktionen, detektivstugan och finalen', () => {
  expect(mobil(war(false))).toContain(tidKvar('8 sekunder'))
  expect(tv({ ...open, war: [{ kind: 'hacker', seat: 1, amount: 3, remaining: 90000 }] })).toContain(tidKvar('1:30'))
  expect(renderToStaticMarkup(<Wait wait={{ after: true, remaining: 61000 }} />)).toContain(tidKvar('1:01'))
  expect(renderToStaticMarkup(<FinalClock clock={{ stage: 'thinking', remaining: 61000 }} />)).toContain(tidKvar('1:01'))
})

// Knapparna Samtal och Uppdrag är desamma i auktionen och i detektivstugan.
it('köpen ser likadana ut i auktionen och i detektivstugan', () => {
  const shop = (auktion: boolean) => renderToStaticMarkup(
    <CallShop auktion={auktion} call={{ price: 50, coins: 70, open: true }} profiles={[]} buy={nothing} buyMission={nothing} />)
  expect(shop(false)).toBe(shop(true))
})

// Alla samtal svaras och avslutas med samma lurar.
it('ett anonymt och ett köpt samtal har samma knappar', () => {
  const buttons = (html: string) => html.match(/<button[^>]*class="call-(answer|decline)[^>]*>.*?<\/button>/g)
  const anonymous = (answered: boolean) => renderToStaticMarkup(<CallView answered={answered} message="Hej" onAnswer={nothing} onHangup={nothing} />)
  const bought = (phase: 'ringing' | 'clue') => renderToStaticMarkup(
    <BoughtCallView call={{ villager: 'N05', name: 'Pyret', clue: 'Spår.', hello: 'h', clip: 'c' }} phase={phase} onAnswer={nothing} onHangUp={nothing} />)
  expect(buttons(bought('ringing'))).toEqual(buttons(anonymous(false)))
  expect(buttons(bought('clue'))).toEqual(buttons(anonymous(true)))
  expect(buttons(bought('ringing'))).toHaveLength(2)
})

// Klar och Redo är alltid den gröna knappen med bock (#967). NameStep är ett formulär.
it('ingen skärm har en egen Klar- eller Redo-knapp utan bock', () => {
  const own = readdirSync(new URL('.', import.meta.url))
    .filter(file => file.endsWith('.tsx') && !file.endsWith('.test.tsx') && file !== 'NameStep.tsx')
    .filter(file => /<button[^>]*>\s*(Klar|Redo)\s*<\/button>|>(Klar|Redo)<\/button>/.test(readFileSync(new URL(file, import.meta.url), 'utf8')))
  expect(own).toEqual([])
})
