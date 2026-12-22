import { expect, it } from 'vitest'
import { endQuestion } from './HostControls'

it('bekräftelsen vid Avsluta säger vad som raderas och att spelet inte kan fortsätta', () => {
  expect(endQuestion).toBe('Avsluta spelet?\nSpelarnas namn, bilder och anteckningar raderas och rummet stängs. Spelet går inte att fortsätta.')
})
