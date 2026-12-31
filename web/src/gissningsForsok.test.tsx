import { expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Gissning } from './Gissning'

// Ärende #1373: innan det tidiga försöket skickas säger bekräftelsen att det bara går en gång.
vi.mock('react', async original => ({
  ...await original<typeof import('react')>(),
  // Andra tillståndet i Gissning är bekräftelsesteget.
  useState: (start: unknown) => [start === false ? true : start, () => {}]
}))

it('bekräftelsen säger att det tidiga försöket bara går en gång och att nästa kommer i finalen', () => {
  const guess = { canGuess: true, attemptsLeft: 1, options: { culprit: [], item: [], place: [], motive: [] } } as unknown as Parameters<typeof Gissning>[0]['guess']
  const html = renderToStaticMarkup(<Gissning guess={guess} profiles={[]} send={() => {}} open />)
  expect(html).toContain('Du kan bara göra det tidiga försöket en gång. Nästa försök kommer i finalen.')
})
