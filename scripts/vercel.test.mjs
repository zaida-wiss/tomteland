import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Ägaren 2026-12-28: inga Vercel-byggen för arbetsgrenar, så att dagsgränsen räcker till dev och main.
describe('vercel.json', () => {
  const off = JSON.parse(readFileSync('vercel.json', 'utf8')).git.deploymentEnabled

  it('bygger inte arbetsgrenar eller stage', () => {
    for (const gren of ['feat/*', 'fix/*', 'chore/*', 'docs/*', 'claude/*', 'stage']) expect(off[gren], gren).toBe(false)
  })

  // Exit 0 hoppar över bygget. I tomteland-dev är dev inte Production för Vercel, så grenen måste släppas igenom.
  const hoppas = (env, ref) => spawnSync('sh', ['-c', JSON.parse(readFileSync('vercel.json', 'utf8')).ignoreCommand],
    { env: { VERCEL_ENV: env, VERCEL_GIT_COMMIT_REF: ref } }).status === 0

  it('bygger Production och dev', () => {
    expect(hoppas('production', 'main')).toBe(false)
    expect(hoppas('preview', 'dev')).toBe(false)
  })

  it('hoppar över andra förhandsbyggen', () => {
    for (const gren of ['stage', 'feat/x', 'main-x', 'devx']) expect(hoppas('preview', gren), gren).toBe(true)
  })

  it('bygger fortfarande dev och main', () => {
    for (const gren of ['dev', 'main']) expect(off[gren]).toBeUndefined()
  })
})
