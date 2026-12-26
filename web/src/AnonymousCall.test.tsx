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

// #212: ett barn som inte läser kan lyssna, och samtalet avslutas först med ett eget tryck.
it('meddelandet kan läsas upp och samtalet avslutas med röda luren', () => {
  const props = { message: 'Hej', clip: 'anonymt-tips-prov-1', onAnswer: () => {}, onReady: () => {}, onHangup: () => {} }
  const waiting = renderToStaticMarkup(<CallView {...props} state={{ phase: 'waiting', elapsed: 3000, cued: true }} />)
  // Före redo finns bara ljudknappen som läser hur man blir redo (#790), inte meddelandets.
  expect(waiting.match(/aria-label="Läs upp"/g)).toHaveLength(1)
  expect(waiting).toContain('class="ready-row"')
  expect(waiting).not.toContain('anonymous-call-message')
  expect(waiting).not.toContain('Hej')
  expect(waiting).not.toContain('Lägg på')
  const message = renderToStaticMarkup(<CallView {...props} state={{ phase: 'message', elapsed: 3000, cued: true }} />)
  expect(message).toContain('aria-label="Läs upp"')
  expect(message).toMatch(/<button(?![^>]*disabled)[^>]*aria-label="Lägg på"/)
})

it('visar meddelandet som text först när spelaren har tryckt på Jag är redo', () => {
  const waiting = { phase: 'waiting' as const, elapsed: 3000, cued: true }
  const beforeReady = renderToStaticMarkup(<CallView state={waiting} message="Hej" onAnswer={() => {}} onReady={() => {}} />)
  expect(beforeReady).toContain('Jag är redo')
  expect(beforeReady).not.toContain('Hej')
  const message = renderToStaticMarkup(<CallView state={{ ...waiting, phase: 'message' }} message="Hej" onAnswer={() => {}} onReady={() => {}} />)
  expect(message).toContain('Hej')
})
