import { NISSAR } from './nisseTexter.js'

// Rösten i de köpta samtalen (#1224). PROVTEXT tills de riktiga ledtrådarna finns (#904).
export const SAMPLE_CLUE = 'Provledtråd: jag såg fotspår i snön bakom bageriet.'
export const CLUE_CLIP = 'samtal-provledtrad'
export const helloClip = (villager: string) => `samtal-hej-${villager}`

// Manus för de förinspelade nissrösterna (scripts/voice.mjs). Namnet följer nissen, så varje nisse har en hälsning.
export function callManuscript(): Record<string, string> {
  return Object.fromEntries([
    ...Object.entries(NISSAR).map(([id, { namn }]) => [helloClip(id), `Hej, det är ${namn}.`]),
    [CLUE_CLIP, SAMPLE_CLUE]
  ])
}
