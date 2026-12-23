import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { CallView } from './AnonymousCall'
import { start } from './callSequence'

// #323: samtalsskärmen för det anonyma tipset. Ingen identitet får synas, inte ens i tillgängliga namn.
it('visar ett inkommande anonymt samtal utan namn, porträtt eller roll', () => {
  const html = renderToStaticMarkup(<CallView state={start()} message="Hej" onAnswer={() => {}} onReady={() => {}} />)
  expect(html).toContain('Anonym Nisse ringer')
  expect(html).toContain('aria-label="Svara"')
  expect(html).toContain('aria-label="Lägg på"')
  expect(html).toContain('role="img"')
  expect(html).not.toMatch(/aria-label="[^"]*Nisse [A-ZÅÄÖ]/)
})

it('den röda luren är märkt som inaktiv och gör ingenting', () => {
  const html = renderToStaticMarkup(<CallView state={start()} message="Hej" onAnswer={() => {}} onReady={() => {}} />)
  expect(html).toMatch(/<button[^>]*aria-label="Lägg på"[^>]*disabled=""/)
})

it('visar meddelandet som text först när spelaren har tryckt på Jag är redo', () => {
  const waiting = { phase: 'waiting' as const, elapsed: 3000, cued: true }
  const beforeReady = renderToStaticMarkup(<CallView state={waiting} message="Hej" onAnswer={() => {}} onReady={() => {}} />)
  expect(beforeReady).toContain('Jag är redo')
  expect(beforeReady).not.toContain('Hej')
  const message = renderToStaticMarkup(<CallView state={{ ...waiting, phase: 'message' }} message="Hej" onAnswer={() => {}} onReady={() => {}} />)
  expect(message).toContain('Hej')
})
