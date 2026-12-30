import { ALLERGIES, allergyClip, type Allergy } from './allergies.js'
import { NISSAR } from './nisseTexter.js'

// Hälsningen i de köpta samtalen (#1224). Ledtråden läses med klippen i clues.ts.
export const helloClip = (villager: string) => `samtal-hej-${villager}`

// Uppmaningen vid svara-knappen (#1230).
export function headphonesManuscript(): Record<string, string> {
  return { 'samtal-horlurar': 'Ta på dig hörlurar eller sänk volymen.' }
}

// Manus för de förinspelade nissrösterna (scripts/voice.mjs). Namnet följer nissen, så varje nisse har en hälsning.
export function callManuscript(): Record<string, string> {
  return Object.fromEntries([
    ...Object.entries(NISSAR).map(([id, { namn }]) => [helloClip(id), `Hej, det är ${namn}.`]),
    // Nissen berättar sin allergi när den presenterar sig (#1148).
    ...(Object.keys(ALLERGIES) as Allergy[]).map(id => [allergyClip(id), ALLERGIES[id].said])
  ])
}
