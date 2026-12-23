import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { ReplikLista } from './Spelbok'

// #346: detektivboken visar alla repliker i ordning, så att man kan bläddra bakåt.
it('listar berättarens repliker i ordning', () => {
  const html = renderToStaticMarkup(<ReplikLista replikor={['Först.', 'Sedan.']} />)
  expect(html.indexOf('Först.')).toBeGreaterThan(-1)
  expect(html.indexOf('Först.')).toBeLessThan(html.indexOf('Sedan.'))
  expect(html).toContain('aria-label="Berättarens repliker"')
})
