import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Lamna, LamnaRuta } from './Lamna'

// #1306: att lämna får inte gå av misstag, och man ska veta att det går att komma tillbaka.
const ruta = () => renderToStaticMarkup(<LamnaRuta stay={() => {}} leave={() => {}} />)

it('Lämna är en symbol med namn, och rutan syns först efter trycket', () => {
  const html = renderToStaticMarkup(<Lamna leave={() => {}} />)
  expect(html).toMatch(/<button[^>]*aria-label="Lämna spelet"/)
  expect(html).not.toContain('<dialog')
})

it('rutan säger hur man kommer tillbaka, och att stanna är huvudknappen', () => {
  const html = ruta()
  expect(html).toContain('skanna koden på TV:n')
  expect(html).toMatch(/<button[^>]*class="nasta"[^>]*>Stanna kvar</)
  // Ägaren 2026-12-30 (#1319): en bekräftelse med röd knapp, inte håll in. Ordet och symbolen bär beskedet, inte bara färgen.
  expect(html).toMatch(/<button[^>]*class="lamna-ja"[^>]*><svg[^]*?<span>Ja, lämna<\/span>/)
  expect(html).not.toContain('Håll in')
  expect(html.indexOf('Stanna kvar')).toBeLessThan(html.indexOf('Ja, lämna'))
  expect(html).not.toContain('går inte att ångra')
})
