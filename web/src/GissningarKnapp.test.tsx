import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { GissningarKnapp } from './GissningarKnapp'

const EXPLANATION = 'Öppnas efter sjätte minispelet'

// Gissningsikonen i marginalen (beslut 2026-12-23): grå låst före sjätte minispelet, gul öppen efter.
it('före sjätte minispelet är ikonen låst, inaktiv och förklarad i aria-label och title', () => {
  const html = renderToStaticMarkup(<GissningarKnapp open={false} />)
  expect(html).toContain(`aria-label="Gissningar. ${EXPLANATION}"`)
  expect(html).toContain(`title="Gissningar. ${EXPLANATION}"`)
  expect(html).toContain('aria-disabled="true"')
  expect(html).toContain('gissningar-stangd')
  expect(html).not.toContain('gissningar-oppen')
})

it('efter sjätte minispelet är ikonen öppen och aktiv under tillgängligt namn Gissningar', () => {
  const html = renderToStaticMarkup(<GissningarKnapp open />)
  expect(html).toContain('aria-label="Gissningar"')
  expect(html).not.toContain('aria-disabled')
  expect(html).not.toContain(EXPLANATION)
  expect(html).toContain('gissningar-oppen')
  expect(html).not.toContain('gissningar-stangd')
})

it('läget syns med form, inte bara färg: lås före och öppet lås efter', () => {
  const closed = renderToStaticMarkup(<GissningarKnapp open={false} />)
  const open = renderToStaticMarkup(<GissningarKnapp open />)
  const shape = (html: string) => html.match(/ d="([^"]+)"/)?.[1]
  expect(shape(closed)).toBeDefined()
  expect(shape(open)).toBeDefined()
  expect(shape(closed)).not.toBe(shape(open))
})

it('är en riktig knapp, så den går att nå med tangentbord även när den är inaktiv', () => {
  expect(renderToStaticMarkup(<GissningarKnapp open={false} />).startsWith('<button')).toBe(true)
  expect(renderToStaticMarkup(<GissningarKnapp open />).startsWith('<button')).toBe(true)
})
