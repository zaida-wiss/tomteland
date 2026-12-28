import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Testgräns (#1078): alla nissar har en baksida att åka med.
describe('nissarnas baksidor', () => {
  it.each(Array.from({ length: 30 }, (_, i) => 'N' + String(i + 1).padStart(2, '0')))('%s har en baksida', id => {
    expect(existsSync(new URL(`../../public/nissar/bak/${id}.webp`, import.meta.url))).toBe(true)
  })
})
