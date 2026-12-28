import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { Wait } from './Wait'

// Ägaren 2026-12-28 (#1117): väntan efter minispelet är detektivstugan, och heter så på TV och mobil.
it('visar namnet Detektivstugan och tiden som är kvar', () => {
  const html = renderToStaticMarkup(<Wait wait={{ after: true, remaining: 61000 }} />)
  expect(html).toContain('<h2>Detektivstugan</h2>')
  expect(html).toContain('1:01 kvar')
})
