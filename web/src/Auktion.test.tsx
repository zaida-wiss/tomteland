import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { existsSync } from 'node:fs'
import { AuktionMobil, AuktionTv, Budval, podier } from './Auktion'

type Auction = NonNullable<GameView['auction']>
const names = ['Mjölkmustaschmannen', 'Pepparkaksmästaren', 'Vintermustaschmannen', 'Midvintermörkret']
const open: Auction = { items: ['reveal', 'hacker'], resolved: false, acted: [1], me: { balance: 7, passed: false } }

// #491, #1074: mobilen visar bara det egna budet. Först väljer man en sak, sedan visas budet för just den.
it('mobilen visar varje sak som en klickbar bild, och att man kan avstå, men inget bud än', () => {
  const html = renderToStaticMarkup(<AuktionMobil auction={open} send={() => {}} pass={() => {}} raise={() => {}} />)
  expect(html).toContain('Avslöja uppdrag')
  expect(html).toContain('Tjuvknep')
  expect(html.match(/<button[^>]*aria-pressed="false"[^>]*><img class="fordel-bild"/g)).toHaveLength(2)
  expect(html).toContain('Avstå')
  expect(html).not.toContain('<input')
  expect(html).not.toContain('Bjud')
  expect(html).not.toContain('<dialog')
  expect(html).not.toContain('Läs upp')
})

it('för den valda saken visas kort text, ett belopp som högst är det man har, och Bjud', () => {
  const html = renderToStaticMarkup(<Budval kind="hacker" about="Stå över minispelet." balance={7} heard bid={() => {}} />)
  expect(html).toContain('Stå över minispelet.')
  expect(html).toContain('max="7"')
  expect(html).toContain('min="1"')
  expect(html).toContain('Bjud')
})

// #1074: ljudknappen för den valda saken kommer när TV:n har berättat klart.
it('ljudknappen visas för den valda saken först när TV:n har berättat', () => {
  const val = (heard: boolean) => renderToStaticMarkup(<Budval kind="hacker" about="Stå över." balance={7} heard={heard} bid={() => {}} />)
  expect(val(true)).toContain('aria-label="Läs upp"')
  expect(val(false)).not.toContain('Läs upp')
})

it('utan tomtepengar kan man höra om saken men inte bjuda', () => {
  const html = renderToStaticMarkup(<Budval kind="hacker" about="Stå över." balance={0} heard bid={() => {}} />)
  expect(html).toContain('Stå över.')
  expect(html).not.toContain('<input')
  expect(html).not.toContain('Bjud')
})

it.each(['reveal', 'peek', 'pass', 'hacker', 'point'])('uppläsningen om %s är inspelad', kind => {
  expect(existsSync(new URL(`../public/audio/fordel-${kind}.mp3`, import.meta.url))).toBe(true)
})

it('efter ett bud visas det egna budet och inga fler val', () => {
  const bid = { ...open, me: { balance: 7, passed: false, bid: { kind: 'hacker' as const, amount: 3 } } }
  const html = renderToStaticMarkup(<AuktionMobil auction={bid} send={() => {}} pass={() => {}} raise={() => {}} />)
  expect(html).toContain('Ditt bud: Tjuvknep, 3')
  expect(html).toContain('Titta på TV:n')
  expect(html).not.toContain('Avstå')
  expect(html).not.toContain('max="7"')
})

it('efter att man avstått visas det, utan val', () => {
  const passed = { ...open, me: { balance: 7, passed: true } }
  const html = renderToStaticMarkup(<AuktionMobil auction={passed} send={() => {}} pass={() => {}} raise={() => {}} />)
  expect(html).toContain('Du avstod')
  expect(html).not.toContain('Avstå')
})

// #491: TV:n visar vilka som har bjudit eller avstått, men inga bud förrän alla är klara.
it('TV:n visar vilka platser som har agerat, men inga bud', () => {
  const html = renderToStaticMarkup(<AuktionTv auction={open} names={names} />)
  expect(html).toContain('Nisseauktion')
  expect(html).toContain('Avslöja uppdrag')
  expect(html).toContain('Mjölkmustaschmannen')
  // #1122: hur många som är klara står inte i panelen.
  expect(html).not.toMatch(/\d+ av \d+/)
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

// #492: den öppna budgivningen. TV:n räknar ner per sak, mobilen höjer bara på sin egen.
it('TV:n visar högsta budet, vem som leder, nedräkningen och vad som är sålt', () => {
  const war = [{ kind: 'hacker' as const, seat: 2, amount: 8, remaining: 7200 }, { kind: 'reveal' as const, seat: 1, amount: 5 }]
  const html = renderToStaticMarkup(<AuktionTv auction={{ ...open, war }} names={names} />)
  expect(html).toContain('Pepparkaksmästaren leder med 8')
  expect(html).toContain('8 sekunder')
  expect(html).toContain('Såld till Mjölkmustaschmannen för 5')
  expect(html).not.toContain('har bjudit eller avstått')
})

it('den som har blivit överbjuden kan höja med +1, +10 eller en egen summa', () => {
  const me = { balance: 20, passed: false, bid: { kind: 'hacker' as const, amount: 3 }, war: { high: 8, leading: false, remaining: 5000 } }
  const html = renderToStaticMarkup(<AuktionMobil auction={{ ...open, me }} send={() => {}} pass={() => {}} raise={() => {}} />)
  expect(html).toContain('Högsta budet på Tjuvknep: 8')
  expect(html).toContain('+1')
  expect(html).toContain('+10')
  expect(html).toContain('min="9"')
  expect(html).toContain('max="20"')
  expect(html).toContain('/fordelar/hacker.webp')
})

it('den som leder, eller vars sak är såld, har inget att höja', () => {
  const bid = { kind: 'hacker' as const, amount: 8 }
  for (const war of [{ high: 8, leading: true, remaining: 5000 }, { high: 8, leading: true }, { high: 8, leading: false }]) {
    const html = renderToStaticMarkup(<AuktionMobil auction={{ ...open, me: { balance: 20, passed: false, bid, war } }} send={() => {}} pass={() => {}} raise={() => {}} />)
    // Bara ljudknappen för saken (#1074) får finnas kvar.
    expect(html.replace(/<div class="read-aloud">.*?<\/div>/, '')).not.toContain('<button')
  }
})

// #1093: överstruken peng på Avstå, och höjningarna är runda mynt.
it('Avstå har en överstruken peng, med texten kvar', () => {
  const html = renderToStaticMarkup(<AuktionMobil auction={open} send={() => {}} pass={() => {}} raise={() => {}} />)
  expect(html).toMatch(/<button[^>]*><svg[^>]*data-symbol="avsta"[\s\S]*?<\/svg>Avstå<\/button>/)
})

it('höjningarna är runda mynt', () => {
  const war = { ...open, me: { balance: 40, passed: false, bid: { kind: 'hacker' as const, amount: 3 }, war: { high: 5, leading: false, remaining: 9000 } } }
  const html = renderToStaticMarkup(<AuktionMobil auction={war} send={() => {}} pass={() => {}} raise={() => {}} />)
  for (const step of ['+1', '+10']) expect(html).toContain('class="saker-mynt">' + step + '</button>')
})

// Ägaren 2026-12-28: fördelarna står på podierna i bilden. Färre än fem fylls från mitten.
it('fördelarna får var sitt podium, och mitten fylls först', () => {
  expect(podier(1)).toEqual([3])
  expect(podier(2)).toEqual([2, 3])
  expect(podier(3)).toEqual([2, 3, 4])
  expect(podier(4)).toEqual([1, 2, 3, 4])
  expect(podier(5)).toEqual([1, 2, 3, 4, 5])
  // Fler än bilden har podier: en vanlig rad, så att inget hamnar ovanpå något annat.
  expect(podier(6)).toEqual([])
})

it('TV:n och mobilen ställer sakerna på podierna', () => {
  const two = { ...open, me: { balance: 7, passed: false } }
  expect(renderToStaticMarkup(<AuktionTv auction={two} names={names} />).match(/data-podie="[23]"/g)).toHaveLength(2)
  expect(renderToStaticMarkup(<AuktionMobil auction={two} send={() => {}} pass={() => {}} raise={() => {}} />).match(/data-podie="[23]"/g)).toHaveLength(2)
})

it('TV:n säljer inga samtal eller uppdrag', () => {
  const html = renderToStaticMarkup(<AuktionTv auction={open} names={names} />)
  expect(html).not.toContain('Köp ett')
  expect(html).not.toContain('/fordelar/call.webp')
  expect(html).not.toContain('/fordelar/mission.webp')
})

// Ägaren 2026-12-28: saldot står redan högst upp vid symbolen.
it('mobilen upprepar inte hur många tomtepengar man har', () => {
  const html = renderToStaticMarkup(<AuktionMobil auction={{ ...open, me: { balance: 7, passed: false } }} send={() => {}} pass={() => {}} raise={() => {}} />)
  expect(html).not.toContain('tomtepengar')
})
