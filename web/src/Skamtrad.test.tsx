import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { Skamtrad } from './Skamtrad'

// Ägaren 2026-12-28: skämtet avbryter ingenting. En liten textrad i kanten, aldrig berättarens stora ruta.
it('är en liten textrad med förnamnet först, utan ruta, stort namn eller knapp', () => {
  const html = renderToStaticMarkup(<Skamtrad text="Ett litet tips! Gunga." who="Anna" />)
  expect(html).toContain('class="skamtrad"')
  expect(html).toContain('Anna: Ett litet tips! Gunga.')
  expect(html).not.toMatch(/narration-caption|<strong|<button|role="dialog"|tabindex/)
})

it('är tom när inget skämt sägs', () => {
  expect(renderToStaticMarkup(<Skamtrad />)).toBe('')
})
