import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { CallView } from './AnonymousCall'

// #323: samtalsskärmen för det anonyma tipset. Ingen identitet får synas, inte ens i tillgängliga namn.
it('visar ett inkommande anonymt samtal utan namn, porträtt eller roll', () => {
  const html = renderToStaticMarkup(<CallView answered={false} message="Hej" onAnswer={() => {}} />)
  expect(html).toContain('Anonym Nisse ringer')
  expect(html).toContain('aria-label="Svara"')
  expect(html).toContain('aria-label="Lägg på"')
  expect(html).toContain('role="img"')
  expect(html).not.toMatch(/aria-label="[^"]*Nisse [A-ZÅÄÖ]/)
})

it('den röda luren är märkt som inaktiv och gör ingenting', () => {
  const html = renderToStaticMarkup(<CallView answered={false} message="Hej" onAnswer={() => {}} />)
  expect(html).toMatch(/<button[^>]*aria-label="Lägg på"[^>]*disabled=""/)
})

// #1224: efter gröna luren står texten direkt, utan Redo, och ljudknappen läser upp den igen.
it('visar texten direkt efter svaret, utan Redo, med ljudknapp och röd lur', () => {
  const html = renderToStaticMarkup(<CallView answered message="Hej" onAnswer={() => {}} onSound={() => {}} onHangup={() => {}} />)
  expect(html).toContain('Hej')
  expect(html).not.toContain('Redo')
  expect(html).not.toContain('aria-label="Svara"')
  expect(html).toContain('aria-label="Läs upp"')
  expect(html).toContain('Använd hörlurar')
  expect(html).toMatch(/<button(?![^>]*disabled)[^>]*aria-label="Lägg på"/)
})

it('ljudknappen stoppar medan rösten hörs och säger till om den inte går att spela', () => {
  const props = { answered: true, message: 'Hej', onAnswer: () => {}, onSound: () => {} }
  expect(renderToStaticMarkup(<CallView {...props} sound={{ playing: true, failed: false }} />)).toContain('aria-label="Stoppa uppläsning"')
  expect(renderToStaticMarkup(<CallView {...props} sound={{ playing: false, failed: true }} />)).toContain('role="status"')
})

it('säger inget meddelande innan man har svarat', () => {
  expect(renderToStaticMarkup(<CallView answered={false} message="Hemligt" onAnswer={() => {}} />)).not.toContain('Hemligt')
})

// #1230 (ägaren 2026-12-30): vid svara-knappen står uppmaningen, och den går att få uppläst. Efter svaret är den borta.
it('ber om hörlurar vid svara-knappen, med ljudknapp', () => {
  const ringing = renderToStaticMarkup(<CallView answered={false} message="Hej" onAnswer={() => {}} />)
  expect(ringing).toContain('Ta på dig hörlurar eller sänk volymen')
  expect(ringing).toContain('aria-label="Läs upp uppmaningen"')
  expect(renderToStaticMarkup(<CallView answered message="Hej" onAnswer={() => {}} />)).not.toContain('sänk volymen')
})
