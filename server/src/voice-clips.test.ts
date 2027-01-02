import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { betManuscript } from './betChallenges.js'
import { callManuscript, headphonesManuscript } from './callClips.js'
import { narrationManuscript } from './narration.js'
import { reactionManuscript } from './reactionPhrases.js'
import { sortingManuscript } from './sorting.js'
import { timingManuscript } from './timing.js'

// Klippen för utmaningar och fraser (#929) är förinspelade. nisse-klipp.json säger vilken text varje klipp lästes in från.
const audio = new URL('../../web/public/audio/', import.meta.url)
const manuscript = () => ({ ...betManuscript(), ...reactionManuscript(), ...timingManuscript(), ...sortingManuscript(), ...callManuscript(), ...headphonesManuscript() })

it('har ett klipp för varje utmaning, fras och instruktion, inläst från just den texten', () => {
  const recorded = JSON.parse(readFileSync(new URL('nisse-klipp.json', audio), 'utf8'))
  for (const [id, text] of Object.entries(manuscript())) {
    expect(recorded[id], id).toBe(text)
    expect(existsSync(new URL(`${id}.mp3`, audio)), id).toBe(true)
  }
})

// #1104: berättaren får aldrig säga något annat än det som står. Varje berättarklipp spåras mot sin text.
it('har ett berättarklipp för varje berättartext, inläst från just den texten', () => {
  const recorded = JSON.parse(readFileSync(new URL('berattare-klipp.json', audio), 'utf8'))
  for (const [id, text] of Object.entries(narrationManuscript())) {
    expect(recorded[id], id).toBe(text)
    expect(existsSync(new URL(`${id}.mp3`, audio)), id).toBe(true)
  }
})

// #1224: den korta tystnaden före rösten, så att mobilen hinner till örat.
it('har tystnaden före samtalsrösten', () => {
  expect(existsSync(new URL('samtal-lyft.mp3', audio))).toBe(true)
})

// #1230: uppmaningen vid svara-knappen går att få uppläst.
it('har ett klipp för uppmaningen om hörlurar', () => {
  expect(headphonesManuscript()['samtal-horlurar']).toBe('Ta på dig hörlurar eller sänk volymen.')
})

// #1407: Sorteringskampens ljudknapp pekade på ett klipp som inte fanns.
it('har en ljudfil för varje klipp som vyerna nämner vid namn', () => {
  const web = new URL('../../web/src/', import.meta.url)
  const views = readdirSync(web).filter(name => name.endsWith('.tsx') && !name.includes('.test.'))
  const clips = views.flatMap(name => [...readFileSync(new URL(name, web), 'utf8').matchAll(/<ReadAloud\b[^>]*?\bclip="([^"]+)"/g)].flatMap(match => match[1]!.split('+')))
  expect(clips).toContain('sorteringskampen-instruktion')
  for (const clip of clips) expect(existsSync(new URL(`${clip}.mp3`, audio)), clip).toBe(true)
})
