import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { SymbolButton } from './Icon'

// #289: sekundära åtgärder i ett moment är symboler i marginalen. Namnet finns kvar, texten syns inte.
it('en symbolknapp har tillgängligt namn och ingen synlig text', () => {
  const html = renderToStaticMarkup(<SymbolButton name="close" label="Ändra gissningen" />)
  expect(html).toContain('aria-label="Ändra gissningen"')
  expect(html).toContain('title="Ändra gissningen"')
  expect(html).toMatch(/<svg[^>]*class="icon"/)
  expect(html.replace(/<[^>]+>/g, '').trim()).toBe('')
})

it('symbolknappen är en riktig knapp, så den går att nå med tangentbord', () => {
  const html = renderToStaticMarkup(<SymbolButton name="back" label="Tillbaka" />)
  expect(html.startsWith('<button')).toBe(true)
})
