import { describe, expect, test } from 'vitest'
import { existsSync } from 'node:fs'
import { scenes, sceneFor } from './scenes'

// Publikt gränssnitt som testas: sceneFor(fas) ger miljön (bakgrunden) för spelets fas, och varje miljö har sina bildfiler.
// Miljöerna är platshållare tills mysteriets platser är definierade; bara kopplingen fas -> miljö ändras då.
const phases = ['lobby', 'intro', 'round-1', 'round-2', 'round-3', 'round-4', 'round-5', 'final']

describe('sceneFor', () => {
  test('varje fas och okänd fas ger en känd miljö', () => {
    for (const phase of [...phases, undefined, 'okänd']) expect(Object.keys(scenes)).toContain(sceneFor(phase))
  })

  test('lobbyn och startsidan visar byn', () => {
    expect(sceneFor('lobby')).toBe('by')
    expect(sceneFor(undefined)).toBe('by')
  })

  test('varje runda har sin egen miljö', () => {
    const rounds = ['round-1', 'round-2', 'round-3', 'round-4', 'round-5'].map(sceneFor)
    expect(new Set(rounds).size).toBe(5)
  })
})

describe('scenes', () => {
  test('varje miljö har en TV-bild och en mobilbild', () => {
    for (const [name, files] of Object.entries(scenes)) {
      expect(existsSync(new URL(`../public/bakgrunder/${files.tv}.webp`, import.meta.url)), name + ' TV').toBe(true)
      expect(existsSync(new URL(`../public/bakgrunder/${files.mobile}.webp`, import.meta.url)), name + ' mobil').toBe(true)
    }
  })
})
