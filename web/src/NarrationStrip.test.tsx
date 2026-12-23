import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { NarrationStrip, forhandsvisning } from './Narrator'

// #346: i mobilen en smal rad med början av berättarens text. Hela texten öppnas vid tryck.
const text = 'Aha. Nu börjar det roliga. Ett minispel närmar sig. En av er ska visa en julfras utan ett enda ord.'

it('kortar texten till en rad vid ett ordgräns', () => {
  const preview = forhandsvisning(text, 40)
  expect(preview.endsWith('…')).toBe(true)
  expect(preview.length).toBeLessThanOrEqual(41)
  expect(text.startsWith(preview.slice(0, -1))).toBe(true)
  expect(preview).not.toMatch(/\s…$/)
})

it('visar en kort text helt', () => {
  expect(forhandsvisning('Hej.', 40)).toBe('Hej.')
})

it('ihopfälld visar början, med knapp som säger att den går att öppna', () => {
  const html = renderToStaticMarkup(<NarrationStrip text={text} />)
  expect(html).toContain('aria-expanded="false"')
  expect(html).toContain('aria-label="Berättaren"')
  expect(html).toContain(forhandsvisning(text, 40))
  expect(html).not.toContain('julfras utan ett enda ord')
})
