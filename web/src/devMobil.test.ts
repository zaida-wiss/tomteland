import { afterEach, expect, it, vi } from 'vitest'

// #738: utvecklingsvyn öppnar fler än två mobiler. På samma adress behöver var och en sin egen identitet.
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules() })

const keyFor = async (search: string) => {
  vi.stubGlobal('location', { search })
  vi.resetModules()
  return (await import('./session')).sessionKey(null)
}

it('ger en extra mobil i utvecklingsvyn en egen identitet, och lämnar de andra oförändrade', async () => {
  expect(await keyFor('?mobil=3')).toBe('tomteland:mobile:3')
  expect(await keyFor('?mobil=4')).toBe('tomteland:mobile:4')
  expect(await keyFor('')).toBe('tomteland:mobile')
})
