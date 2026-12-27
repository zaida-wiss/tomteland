// #919: varje fråga som spelet har bilder till ska ha alla fem filerna, inom bildplanens storlek.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, test } from 'vitest'

const root = fileURLToPath(new URL('..', import.meta.url))

test('bilderna i web/public/wyr stämmer med listan i spelet och är högst 60 kB', () => {
  const list = readFileSync(root + 'web/src/Wyr.tsx', 'utf8').match(/MED_BILD = new Set\(\[([^\]]*)\]\)/)?.[1] ?? ''
  const expected = [...list.matchAll(/'(\d\w)'/g)].flatMap(([, id]) => [0, 1, 2, 3, 4].map(option => `${id}-${option}.webp`))
  expect(expected.length).toBeGreaterThan(0)
  expect(readdirSync(root + 'web/public/wyr').sort()).toEqual(expected.sort())
  for (const file of expected) expect(statSync(`${root}web/public/wyr/${file}`).size, file).toBeLessThanOrEqual(60_000)
})
