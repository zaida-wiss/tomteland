import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { readFileSync } from 'node:fs'
import { Picture, Valslista, caption } from './Valslista'

// Beslut 2026-12-24 (#684): misstänkta, platser, föremål och motiv är en lista som scrollas neråt.
// Svep åt sidan finns inte. Samma design i alla fyra kategorier. Rader och bilder minst 48 px.
const css = readFileSync(new URL('./gissning.css', import.meta.url), 'utf8')

function regel(väljare: string) {
  const träff = css.match(new RegExp(väljare.replace(/\./g, '\\.') + '\\s*\\{([^}]*)\\}'))
  return träff?.[1] ?? ''
}

const rader = [
  { value: 'a', namn: 'Nisse ett', bild: <span>A</span> },
  { value: 'b', namn: 'Nisse två', bild: <span>B</span> },
]

it('använder samma lista i alla fyra kategorier', () => {
  const kategorier = ['Misstänkt', 'Föremål', 'Plats', 'Motiv']
  const former = kategorier.map(label =>
    renderToStaticMarkup(<Valslista label={label} rader={rader} close={() => {}} />).replaceAll(label, 'ETIKETT'))
  expect(new Set(former).size).toBe(1)
  expect(former[0]).toContain('class="valslista"')
})

it('markerar det valda med text och symbol, inte bara med färg', () => {
  const svar = renderToStaticMarkup(<Valslista label="Motiv" rader={rader} valt="b" close={() => {}} />)
  expect(svar).toContain('aria-pressed="true"')
  expect(svar).toContain('aria-pressed="false"')
  expect(svar).toContain('✓')
  expect(svar).toContain('Nisse två')
})

it('har ingen svepning åt sidan', () => {
  const svar = renderToStaticMarkup(<Valslista label="Plats" rader={rader} close={() => {}} />)
  expect(svar).not.toContain('bildval')
  expect(svar).not.toContain('Föregående')
  expect(svar).not.toContain('Nästa')
  expect(css).not.toContain('bildval')
  expect(css).not.toContain('touch-action')
})

it('scrollas neråt och rader är minst 48 px', () => {
  const lista = regel('.valslista')
  expect(lista).toMatch(/overflow-y:\s*auto/)
  expect(lista).toMatch(/max-height:/)
  expect(regel('.valslista-rad')).toMatch(/min-height:\s*48px/)
})

it('bilder är minst 48 px så att de känns igen', () => {
  const bild = regel('.valslista-bild')
  expect(bild).toMatch(/width:\s*48px/)
  expect(bild).toMatch(/height:\s*48px/)
})

it('skiljer barnmotiv med olika former även utan färg', () => {
  const values = ['Hade bråttom', 'Bus som gick fel', 'Ville få en kompis', 'Ville ha samma sak',
    'Ville hjälpa till', 'Var nyfiken', 'Ville överraska', 'Blev rädd', 'Blev arg', 'Förstod fel']
  const pictures = values.map(value => {
    const svg = renderToStaticMarkup(<Picture value={value} />)
    expect(svg).toContain('aria-label="' + caption(value) + '"')
    return svg
  })
  for (const pattern of [/<path d="([^"]+)"/, /<circle [^>]*fill="([^"]+)"/]) {
    const details = pictures.map(svg => svg.match(pattern)?.[1])
    expect(details.every(Boolean)).toBe(true)
    expect(new Set(details).size).toBe(values.length)
  }
})

it('visar bild även för motiven i äldre sparade spel', () => {
  for (const value of ['Ville bara busa', 'Var avundsjuk', 'bus', 'avund', 'misstag']) {
    const svg = renderToStaticMarkup(<Picture value={value} />)
    expect(svg).toContain('aria-label="' + caption(value) + '"')
    expect(svg).toContain('<path ')
  }
})

// #1116: alla tio platser har en egen bild i listan.
it('visar platsens bild för alla tio platser', () => {
  const places = ['torget', 'gamla biblioteket', 'skogsstigen', 'verkstaden', 'frusna sjön', 'kyrkan',
    'bastun', 'pepparkaksbageriet', 'stallet', 'julpostkontoret']
  const sources = places.map(value => renderToStaticMarkup(<Picture value={value} />).match(/src="(\/bakgrunder\/[^"]+)"/)?.[1])
  expect(sources.every(Boolean)).toBe(true)
  expect(new Set(sources).size).toBe(10)
})
