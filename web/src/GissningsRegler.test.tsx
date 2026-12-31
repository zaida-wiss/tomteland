import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { GissningsRegler } from './GissningsRegler'
import { Slutgissning } from './Slutgissning'

// Ärende #129: spelarna får veta gissningsreglerna i förväg och påminns inför finalen.
it('reglerna säger att gissningen är gratis, när den öppnas och vad man får veta', () => {
  const html = renderToStaticMarkup(<GissningsRegler />)
  for (const text of ['gratis', 'sjätte minispelet', 'hur många som var rätt', 'försprång', 'bara en gång', 'I finalen får du inget svar'])
    expect(html).toContain(text)
})

const paminnelse = (attemptsLeft: number) => renderToStaticMarkup(
  <Slutgissning me={{ attemptsLeft, sealed: false }} profiles={[]} send={() => {}} discussion />)

it('inför finalen påminns spelaren om hur många försök som är kvar', () => {
  expect(paminnelse(2)).toContain('Du har 2 försök kvar.')
  expect(paminnelse(1)).toContain('Du har 1 försök kvar.')
  expect(paminnelse(1)).toContain('I finalen får du inget svar')
  expect(paminnelse(0)).toContain('Inga försök kvar')
})
