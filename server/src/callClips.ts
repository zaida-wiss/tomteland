import { NISSAR } from './nisseTexter.js'

// Hälsningen i de köpta samtalen (#1224). Ledtråden läses med klippen i clues.ts.
export const helloClip = (villager: string) => `samtal-hej-${villager}`

// Manus för de förinspelade nissrösterna (scripts/voice.mjs). Namnet följer nissen, så varje nisse har en hälsning.
export function callManuscript(): Record<string, string> {
  return Object.fromEntries(Object.entries(NISSAR).map(([id, { namn }]) => [helloClip(id), `Hej, det är ${namn}.`]))
}
