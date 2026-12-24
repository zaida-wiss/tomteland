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
  const values = ['Hade bråttom', 'Ville bara busa', 'Ville få en kompis',
    'Var avundsjuk', 'Ville hjälpa till', 'Var nyfiken']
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
