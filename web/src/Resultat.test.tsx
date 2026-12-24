import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Resultat } from './Resultat'

const rows = [{ seat: 1, earned: 0, total: 40 }, { seat: 2, earned: 30, total: 30 }]

it('visar poängen från minispelet och totalt, mest först', () => {
  const html = renderToStaticMarkup(<Resultat names={['Anna', 'Bo']} result={{ rows }} />)
  expect(html).toContain('Resultat och poäng')
  expect(html.indexOf('Bo')).toBeLessThan(html.indexOf('Anna'))
  expect(html).toContain('+30')
  expect(html).toContain('totalt 40')
  expect(html).not.toContain('fördelar')
})

it('säger vem som köpte nissesamtal, eller att ingen gjorde det', () => {
  expect(renderToStaticMarkup(<Resultat names={['Anna', 'Bo']} result={{ rows, calls: [2] }} />)).toContain('Nissesamtal: Bo')
  expect(renderToStaticMarkup(<Resultat result={{ rows, calls: [] }} />)).toContain('Inga nissesamtal köptes')
})

it('säger vem som använde vilken fördel, eller att ingen gjorde det', () => {
  const used = renderToStaticMarkup(<Resultat names={['Anna', 'Bo']} result={{ rows, advantages: [{ seat: 1, kind: 'peek' }] }} />)
  expect(used).toContain('Använda fördelar: Anna (Tjuvkika)')
  expect(renderToStaticMarkup(<Resultat result={{ rows, advantages: [] }} />)).toContain('Inga fördelar användes')
})
