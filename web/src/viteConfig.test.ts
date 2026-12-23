import { describe, expect, it } from 'vitest'
import config from '../vite.config'

// Utvecklingsvyn (#448): mobil 2 laddas via 127.0.0.1 och mobil 1 via localhost.
// Vite måste lyssna på båda, annars avvisas mobil 2. Gäller bara lokal utveckling.
describe('utvecklingsserverns adress', () => {
  it('lyssnar på alla adresser, så att både localhost och 127.0.0.1 når den', () => {
    expect(config.server?.host).toBe(true)
  })
})
