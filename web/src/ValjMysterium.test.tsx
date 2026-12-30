import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { ValjMysterium } from './ValjMysterium'

// #1277: hela spelet börjar med att välja mysterium. Inget lottas.
const html = (chosen?: string) => renderToStaticMarkup(<ValjMysterium chosen={chosen} start={() => {}} back={() => {}} />)

it('har ett val med bild och rubrik för varje mysterium, och inget lottaval', () => {
  const list = html()
  expect(list.match(/<img /g)).toHaveLength(30)
  expect(list).toContain('Hålet i isen')
  expect(list).not.toMatch(/Starta|slump|lotta/i)
})

it('det valda syns med rubrik, bild och uppläsning, går att byta och startas med en knapp', () => {
  const one = html('grot')
  expect(one).toContain('Den tomma grytan')
  expect(one).toContain('/mysterier/grot.svg')
  expect(one).toContain('Läs upp')
  expect(one).toContain('Starta')
  expect(one).toContain('Byt mysterium')
  expect(one.match(/<img /g)).toHaveLength(1)
})
