import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Picture, caption } from './Bildval'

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
