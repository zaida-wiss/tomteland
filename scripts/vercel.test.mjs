import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Ägaren 2026-12-28: inga Vercel-byggen för arbetsgrenar, så att dagsgränsen räcker till dev och main.
describe('vercel.json', () => {
  const off = JSON.parse(readFileSync('vercel.json', 'utf8')).git.deploymentEnabled

  it('bygger inte arbetsgrenar eller stage', () => {
    for (const gren of ['feat/*', 'fix/*', 'chore/*', 'docs/*', 'claude/*', 'stage']) expect(off[gren], gren).toBe(false)
  })

  // Exit 0 hoppar över bygget. main är Production i tomteland, dev i tomteland-dev.
  it('bygger bara Production: main i tomteland och dev i tomteland-dev', () => {
    expect(JSON.parse(readFileSync('vercel.json', 'utf8')).ignoreCommand).toBe('[ "$VERCEL_ENV" != "production" ]')
  })

  it('bygger fortfarande dev och main', () => {
    for (const gren of ['dev', 'main']) expect(off[gren]).toBeUndefined()
  })
})
