import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { HostBar, HostControls, endQuestion } from './HostControls'

it('bekräftelsen vid Avsluta säger vad som raderas och att spelet inte kan fortsätta', () => {
  expect(endQuestion).toBe('Avsluta spelet?\nSpelarnas namn, bilder och anteckningar raderas och rummet stängs. Spelet går inte att fortsätta.')
})

// #491: TV:ns hoppa över avslutar auktionen med de bud som finns.
it('TV:n har en knapp för att hoppa över auktionen medan den pågår', () => {
  const game = { phase: 'round-2', players: [], done: [], starters: [], auction: { items: ['hacker'], acted: [], passed: [] } }
  const html = renderToStaticMarkup(<HostBar game={game as never} host={() => {}} end={() => {}} />)
  expect(html).toContain('aria-label="Hoppa över auktionen"')
})

// #640: beslutet 2–30 spelare gäller överallt, så startknappen följer det.
const startButton = (players: number) => renderToStaticMarkup(<HostControls players={players} start={() => {}} />)
const disabled = (players: number) => /<button[^>]*disabled/.test(startButton(players))

it('startknappen är avstängd med färre än två nissar', () => {
  expect(disabled(0)).toBe(true)
  expect(disabled(1)).toBe(true)
})

it('startknappen är aktiv med 2 till 30 nissar, också över fyra', () => {
  for (const players of [2, 4, 5, 10, 30]) expect(disabled(players), `${players} nissar`).toBe(false)
})

it('startknappen är avstängd med fler än 30 nissar', () => {
  expect(disabled(31)).toBe(true)
})
