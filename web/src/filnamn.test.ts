import { readdirSync } from 'node:fs'
import { expect, it } from 'vitest'

it('modulnamnen skiljer sig även utan hänsyn till versaler (macOS)', () => {
  const namn = readdirSync(import.meta.dirname)
    .filter(fil => /\.tsx?$/.test(fil))
    .map(fil => fil.replace(/\.tsx?$/, '').toLowerCase())
  expect(namn.filter((n, i) => namn.indexOf(n) !== i)).toEqual([])
})
