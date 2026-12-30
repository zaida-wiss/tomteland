import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { Advantage, GameView } from '@tomteland/shared'
import { AuktionMobil, AuktionTv } from './Auktion'
import { CallShop } from './BoughtCall'
import { Fordelar, FordelVal } from './Fordelar'
import { Uppdrag } from './Uppdrag'

// #797, beslut 2026-12-27: fördelar och köp visas som ett föremål med transparent bakgrund, inte som symboler.
const kinds: Advantage['kind'][] = ['reveal', 'peek', 'pass', 'hacker', 'point']
// Bilden är utsmyckning: namnet står i text bredvid, så den får inget eget namn.
const bild = (name: string) => `<img class="fordel-bild" src="/fordelar/${name}.webp" alt=""/>`

it.each([...kinds, 'call', 'mission'])('bilden för %s finns i appen', name => {
  expect(existsSync(new URL(`../public/fordelar/${name}.webp`, import.meta.url))).toBe(true)
})

it.each(kinds)('%s visas med sin bild i lådan och som vald', kind => {
  const advantage = { id: 'f1', kind, price: 40 }
  expect(renderToStaticMarkup(<Fordelar advantages={[advantage]} use={() => {}} />)).toContain(bild(kind))
  expect(renderToStaticMarkup(<FordelVal advantage={advantage} choices={[]} usable pick={() => {}} back={() => {}} use={() => {}} />)).toContain(bild(kind))
})

it('auktionen visar bilderna på mobilen och TV:n', () => {
  const auction: NonNullable<GameView['auction']> = { items: kinds, resolved: false, acted: [], me: { balance: 7, passed: false } }
  const war = { ...auction, war: [{ kind: 'peek' as const, seat: 1, amount: 3, remaining: 5000 }] }
  for (const kind of kinds) {
    expect(renderToStaticMarkup(<AuktionMobil auction={auction} send={() => {}} pass={() => {}} raise={() => {}} />)).toContain(bild(kind))
    expect(renderToStaticMarkup(<AuktionTv auction={auction} names={['Kim']} />)).toContain(bild(kind))
  }
  expect(renderToStaticMarkup(<AuktionTv auction={war} names={['Kim']} />)).toContain(`${bild('peek')}<span>Tjuvkika</span>`)
})

it('köp av samtal och uppdrag visar telefonen och anteckningstavlan', () => {
  const html = renderToStaticMarkup(<CallShop call={{ price: 50, coins: 70, open: true }} profiles={[]} buy={() => {}} buyMission={() => {}} />)
  expect(html).toContain(bild('call'))
  expect(html).toContain(bild('mission'))
  expect(html).not.toContain('📞')
})

it('ett ostartat uppdrag i lådan visas med anteckningstavlan', () => {
  expect(renderToStaticMarkup(<Uppdrag missions={[{ id: 'm1' }]} start={() => {}} />)).toContain(bild('mission'))
})

// Beslut 2026-12-30: ägarens nya bilder. Luften under föremålet följer bildfilen, så att det vilar på podiet.
it('på TV:ns podier står de nya bilderna med rätt luft under sig', () => {
  const luft = { reveal: .043, peek: .094, pass: .036, hacker: .026, point: .026 }
  const html = renderToStaticMarkup(<AuktionTv auction={{ items: kinds, resolved: false, acted: [], me: { balance: 7, passed: false } }} names={['Kim']} />)
  for (const kind of kinds) {
    const styled = html.match(new RegExp(`--luft:([\\d.]+)[^<]*<img class="fordel-bild" src="/fordelar/${kind}\\.webp"`))
    expect(Number(styled?.[1]), kind).toBeCloseTo(luft[kind], 2)
  }
})
