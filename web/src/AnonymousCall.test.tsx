import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { AnonymousCall } from './AnonymousCall'

// #323: samtalsskärmen för det anonyma tipset. Ingen identitet får synas, inte ens i tillgängliga namn.
it('visar ett inkommande anonymt samtal utan namn, porträtt eller roll', () => {
  const html = renderToStaticMarkup(<AnonymousCall onAnswer={() => {}} />)
  expect(html).toContain('Anonym Nisse ringer')
  expect(html).toContain('aria-label="Svara"')
  expect(html).toContain('aria-label="Lägg på"')
  expect(html).toContain('role="img"')
  expect(html).not.toMatch(/aria-label="[^"]*Nisse [A-ZÅÄÖ]/)
})

it('den röda luren är märkt som inaktiv och gör ingenting', () => {
  const html = renderToStaticMarkup(<AnonymousCall onAnswer={() => {}} />)
  expect(html).toMatch(/<button[^>]*aria-label="Lägg på"[^>]*disabled=""/)
})
