import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Uppdrag } from './Uppdrag'

it('visar ett ostartat uppdrag bara som en symbol och ett startat med text och påminnelse', () => {
  const html = renderToStaticMarkup(<Uppdrag start={() => {}} missions={[{ id: 'm1' }, { id: 'm2', text: 'Säg pepparkaka tre gånger.', clip: 'uppdrag-3' }]} />)
  expect(html).toContain('aria-label="Starta uppdrag 1"')
  expect(html).not.toContain('Starta uppdrag 2')
  expect(html.split('Säg pepparkaka tre gånger.')).toHaveLength(2)
  expect(html).toContain('Gör det inför någon annan')
  expect(html).toContain('aria-label="Dina uppdrag"')
})
