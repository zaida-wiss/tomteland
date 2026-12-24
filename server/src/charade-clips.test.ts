import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { charadeManuscript } from './charades.js'

// Klippen är förinspelade och heter efter plats i listan. scripts/voice.mjs skriver i charad-klipp.json
// vilken text varje klipp lästes in från, så att ett inaktuellt klipp syns när manuset ändras.
const audio = new URL('../../web/public/audio/', import.meta.url)
const recorded = new URL('charad-klipp.json', audio)

it('har ett klipp för varje fras, inläst från just den texten', () => {
  const texts = existsSync(recorded) ? JSON.parse(readFileSync(recorded, 'utf8')) : {}
  expect(texts).toEqual(charadeManuscript())
  for (const id of Object.keys(charadeManuscript())) {
    expect(existsSync(new URL(`${id}.mp3`, audio)), id).toBe(true)
  }
})

it('har inga klipp kvar som inte längre hör till en fras', () => {
  const clips = readdirSync(audio).filter(file => file.startsWith('charad-') && file.endsWith('.mp3'))
  expect(clips.sort()).toEqual(Object.keys(charadeManuscript()).map(id => `${id}.mp3`).sort())
})
