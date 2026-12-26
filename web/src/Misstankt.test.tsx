import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Misstankt, MisstanktVal } from './Misstankt'

// #324: knappen, och listan med alla andra spelare.
const choices = [{ seat: 2, name: 'Kim · Snöa', id: 'N02' }, { seat: 3, name: 'Gran', id: 'N03' }]
const val = (accuse: Partial<Parameters<typeof MisstanktVal>[0]['accuse']> = {}, picked?: number) =>
  renderToStaticMarkup(<MisstanktVal choices={choices} accuse={{ price: 50, coins: 100, open: true, ...accuse }} picked={picked} pick={() => {}} send={() => {}} back={() => {}} />)
const disabled = /<button[^>]*disabled=""[^>]*>Peka ut</

it('Misstänkt är en symbol med namn i marginalen', () => {
  const html = renderToStaticMarkup(<Misstankt accuse={{ price: 50, coins: 100, open: true }} choices={choices} send={() => {}} />)
  expect(html).toMatch(/<button[^>]*aria-label="Misstänkt: peka ut någon"/)
  expect(html).not.toContain('<dialog')
})

it('efter trycket syns bara vem man pekade ut', () => {
  const after = val({ coins: 50, open: false, target: 2 })
  expect(after).toContain('Du har pekat ut Kim · Snöa')
  expect(after).toContain('Utfallet visas innan ni lämnar platsen')
  expect(after).not.toContain('Peka ut</button>')
})

it('listan visar de andra spelarna, och priset, och kräver ett val', () => {
  const html = val()
  expect(html).toContain('Kim · Snöa')
  expect(html).toContain('Gran')
  expect(html).toContain('50 tomtepengar')
  expect(html).toMatch(disabled)
  expect(val({}, 2)).not.toMatch(disabled)
})

it('med för få tomtepengar går det inte, och det står varför', () => {
  const html = val({ coins: 20, open: false }, 2)
  expect(html).toContain('Du har 20 tomtepengar')
  expect(html).toMatch(disabled)
})

// #894: en nisse som har lämnat går inte att peka ut.
it('listan visar inte nissar som har lämnat', () => {
  const html = val({ gone: [2] })
  expect(html).not.toContain('Kim · Snöa')
  expect(html).toContain('Gran')
  expect(val({ gone: [2] }, 2)).toMatch(disabled)
})
