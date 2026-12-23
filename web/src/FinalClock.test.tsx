import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { FinalClock, Slutgissning } from './Slutgissning'

// #367: finalens två faser. Diskussionen visar frågan och nedräkningen; betänketiden visar nedräkningen.
it('diskussionen visar frågan och nedräkningen', () => {
  const html = renderToStaticMarkup(<FinalClock clock={{ stage: 'discussion', remaining: 300000 }} />)
  expect(html).toContain('Vill ni fråga varandra någonting innan vi bestämmer oss?')
  expect(html).toContain('5:00')
  expect(html).toContain('role="timer"')
})

it('betänketiden visar nedräkningen men ingen fråga', () => {
  const html = renderToStaticMarkup(<FinalClock clock={{ stage: 'thinking', remaining: 61000 }} />)
  expect(html).toContain('Betänketid')
  expect(html).toContain('1:01')
  expect(html).not.toContain('Vill ni fråga')
})

it('mobilen säger under diskussionen att slutgissningen kommer sen, utan gissningsknapp', () => {
  const me = { attemptsLeft: 2, sealed: false }
  const html = renderToStaticMarkup(<Slutgissning me={me} profiles={[]} send={() => {}} discussion />)
  expect(html).toContain('Slutgissningen öppnas när betänketiden börjar')
  expect(html).not.toContain('Slutgissning</button>')
})
