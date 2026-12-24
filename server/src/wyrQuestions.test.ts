import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { QUESTIONS, wyrManuscript } from './wyrQuestions.js'

// Testgräns: manuset för uppläsningen av Would you rather. Varje fråga och varje svar har ett eget klipp med samma text
// som står på skärmen. Svarsklippen namnges efter svarets ursprungliga position (0–4), inte efter rutan på telefonen.
const audioDir = join(fileURLToPath(new URL('.', import.meta.url)), '../../web/public/audio')

describe('wyrManuscript', () => {
  const manuscript = wyrManuscript()

  it('har ett klipp per fråga (40) och ett per svar (200)', () => {
    expect(QUESTIONS).toHaveLength(40)
    const ids = Object.keys(manuscript)
    expect(ids.filter(id => id.startsWith('wyr-fraga-'))).toHaveLength(40)
    expect(ids.filter(id => id.startsWith('wyr-svar-'))).toHaveLength(200)
    expect(ids).toHaveLength(240)
  })

  it('läser exakt den text som visas, för frågan och varje svar', () => {
    for (const question of QUESTIONS) {
      expect(manuscript[`wyr-fraga-${question.id}`]).toBe(question.text)
      question.options.forEach((text, option) => {
        expect(manuscript[`wyr-svar-${question.id}-${option}`]).toBe(text)
      })
    }
  })

  it('har ett inspelat klipp i web/public/audio för varje klipp-id', () => {
    const missing = Object.keys(manuscript).filter(id => !existsSync(join(audioDir, `${id}.mp3`)))
    expect(missing).toEqual([])
  })
})
