import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { HostBar, endQuestion } from './HostControls'

it('bekräftelsen vid Avsluta säger vad som raderas och att spelet inte kan fortsätta', () => {
  expect(endQuestion).toBe('Avsluta spelet?\nSpelarnas namn, bilder och anteckningar raderas och rummet stängs. Spelet går inte att fortsätta.')
})

// #491: TV:ns hoppa över avslutar auktionen med de bud som finns.
it('TV:n har en knapp för att hoppa över auktionen medan den pågår', () => {
  const game = { phase: 'round-2', players: [], done: [], starters: [], auction: { items: ['hacker'], acted: [], passed: [] } }
  const html = renderToStaticMarkup(<HostBar game={game as never} host={() => {}} end={() => {}} />)
  expect(html).toContain('aria-label="Hoppa över auktionen"')
})
