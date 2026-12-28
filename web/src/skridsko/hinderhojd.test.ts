import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Ägaren 2026-12-28 (#1159): klädlinan och granslingan ska hänga så högt att man ser att man ska under.
/** Höjd genom bredd, ur WebP-filens huvud (VP8X: 24 bitar, ett mindre än måttet). */
function shape(name: string) {
  const file = readFileSync(new URL(`../../public/skridsko/${name}.webp`, import.meta.url))
  expect(file.toString('ascii', 12, 16)).toBe('VP8X')
  return (file.readUIntLE(27, 3) + 1) / (file.readUIntLE(24, 3) + 1)
}

describe('hinder man duckar under', () => {
  it.each([['lina', .8], ['gren', .9]])('%s står på höga stolpar', (name, least) => {
    expect(shape(name)).toBeGreaterThanOrEqual(least)
  })
})
