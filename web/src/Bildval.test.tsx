import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Picture, caption, swipeStep } from './Bildval'

it('byter bild först när svepet är tillräckligt långt, annars går det tillbaka', () => {
  expect(swipeStep(-120)).toBe(1)
  expect(swipeStep(120)).toBe(-1)
  expect(swipeStep(-20)).toBe(0)
  expect(swipeStep(20)).toBe(0)
  expect(swipeStep(0)).toBe(0)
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
