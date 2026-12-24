import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Gissning } from './Gissning'

// #441: Spelbok och Gissa är fasta symboler i marginalen, utan synlig text, med tillgängligt namn (beslut 2026-12-24).
it('Gissa-knappen när inga försök finns är en symbol utan synlig text', () => {
  const guess = { canGuess: false, options: [] } as unknown as Parameters<typeof Gissning>[0]['guess']
  const html = renderToStaticMarkup(<Gissning guess={guess} names={[]} profiles={[]} send={() => {}} />)
  expect(html).toContain('class="symbol-button gissning-knapp')
  expect(html).toContain('aria-label="Inga försök kvar"')
  expect(html.replace(/<[^>]+>/g, '').replace(/🔎/g, '').trim()).toBe('')
})
