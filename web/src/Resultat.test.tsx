import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Resultat } from './Resultat'

const rows = [{ seat: 1, earned: 0, total: 40 }, { seat: 2, earned: 30, total: 30 }]

it('visar bara poängen från minispelet, ingen totalsumma, mest först', () => {
  const html = renderToStaticMarkup(<Resultat tv names={['Anna', 'Bo']} result={{ rows }} />)
  expect(html).toContain('Resultat och poäng')
  expect(html.indexOf('Bo')).toBeLessThan(html.indexOf('Anna'))
  expect(html).toContain('+30')
  expect(html).not.toMatch(/totalt|\+40|>40</)
  expect(html).not.toContain('fördelar')
})

it('säger vem som köpte nissesamtal, eller att ingen gjorde det', () => {
  expect(renderToStaticMarkup(<Resultat tv names={['Anna', 'Bo']} result={{ rows, calls: [2] }} />)).toContain('Nissesamtal: Bo')
  expect(renderToStaticMarkup(<Resultat tv result={{ rows, calls: [] }} />)).toContain('Inga nissesamtal köptes')
})

it('säger vem som använde vilken fördel, och ingenting om ingen gjorde det', () => {
  const used = renderToStaticMarkup(<Resultat tv names={['Anna', 'Bo']} result={{ rows, advantages: [{ seat: 1, kind: 'peek' }] }} />)
  expect(used).toContain('Använda fördelar: Anna (Tjuvkika)')
  expect(renderToStaticMarkup(<Resultat tv result={{ rows, advantages: [] }} />)).not.toContain('fördelar')
})

// #760, ägaren 2026-12-27: en lodrät lista med spelarens ansikte och namn, i placeringsordning.
it('visar ansikte, spelarens namn och nissens namn för varje rad, egen bild före nissens', () => {
  const profiles = [
    { id: 'N01', seat: 1, name: 'Anna', playerName: 'Kim', status: 'online' as const, coins: 40 },
    { id: 'N02', seat: 2, name: 'Bo', status: 'online' as const, coins: 30, photo: 'data:image/png;base64,abc' }
  ]
  const html = renderToStaticMarkup(<Resultat tv names={['Anna', 'Bo']} profiles={profiles} result={{ rows }} />)
  expect(html.match(/data-nisse=/g)).toHaveLength(2)
  expect(html).toContain('data:image/png;base64,abc')
  expect(html).toContain('Kim')
})

it('30 spelare läggs ut som kort, fyra i bredd på TV:n', () => {
  const many = Array.from({ length: 30 }, (_, i) => ({ seat: i + 1, earned: 30 - i, total: 30 }))
  expect(renderToStaticMarkup(<Resultat tv result={{ rows: many }} />)).toContain('--kort:4')
})

// #981, ägaren 2026-12-27: listan visas bara på TV:n. Mobilen har det egna och hänvisar dit.
it('mobilen visar bara det egna resultatet och hänvisar till TV:n', () => {
  const html = renderToStaticMarkup(<Resultat tv={false} seat={2} names={['Anna', 'Bo']} result={{ rows, calls: [1], advantages: [] }} />)
  expect(html).toContain('<p>Du fick +30</p>')
  expect(html).toContain('Titta på TV:n')
  for (const other of ['<li', '<table', 'Anna', 'totalt', 'Nissesamtal', 'fördelar']) expect(html).not.toContain(other)
})

it('den som inte har någon rad får bara hänvisningen', () => {
  const html = renderToStaticMarkup(<Resultat tv={false} result={{ rows }} />)
  expect(html).toContain('Titta på TV:n')
  expect(html).not.toContain('Du fick')
})

it('säger om fördelen gav något (#497)', () => {
  const html = renderToStaticMarkup(<Resultat tv names={['Anna', 'Bo']} result={{ rows, advantages: [{ seat: 1, kind: 'peek', gave: true }, { seat: 2, kind: 'peek', gave: false }] }} />)
  expect(html).toContain('Anna (Tjuvkika, fick en ledtråd)')
  expect(html).toContain('Bo (Tjuvkika, fick inget)')
})

it('säger vem som avslöjade ett uppdrag (#498)', () => {
  const html = renderToStaticMarkup(<Resultat tv names={['Anna', 'Bo']} result={{ rows, advantages: [{ seat: 1, kind: 'reveal', gave: true }, { seat: 2, kind: 'reveal', gave: false }] }} />)
  expect(html).toContain('Anna (Avslöja uppdrag, avslöjade ett uppdrag)')
  expect(html).toContain('Bo (Avslöja uppdrag, inget uppdrag)')
})
