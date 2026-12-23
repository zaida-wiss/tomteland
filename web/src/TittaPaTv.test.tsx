import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { NarrationCaption, SLUTORD, TittaPaTv } from './Narrator'
import { narrationManuscript } from '../../server/src/narration'

// #583: på mobilen står bara ”Titta på TV:n” medan berättaren pratar. Inget går att trycka på i raden.
it('säger Titta på TV:n till alla, även skärmläsare', () => {
  const html = renderToStaticMarkup(<TittaPaTv />)
  expect(html).toContain('role="status"')
  expect(html).toContain('Titta på TV:n')
  expect(html).not.toContain('<button')
})

// #582: rutan har sin fulla storlek från början, så att den inte hoppar medan texten skrivs ut.
it('TV:ns ruta har plats för hela texten medan den skrivs ut', () => {
  const html = renderToStaticMarkup(<NarrationCaption text="Välkomna till Tomteland." progress={0.5} />)
  expect(html).toContain('aria-label="Välkomna till Tomteland."')
  expect(html).toMatch(/class="kommande"[^>]*>[^<]+</)
  expect(html.replace(/<[^>]+>/g, '')).toBe('Välkomna till Tomteland.')
})

it('slutorden på TV:n är desamma som i klippet', () => {
  expect(SLUTORD).toBe(narrationManuscript()['berattare-slut'])
})
