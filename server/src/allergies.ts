// Allergierna (#1148, ägaren 2026-12-30). Fördelningen är densamma varje spel, vem som får vilken lottas.
// `said` sägs av nissen i samtalet och står på skärmen med samma ord. `about` står i spelboken.
export const ALLERGIES = {
  notter: { count: 3, said: 'Jag tål inte nötter.', about: 'Tål inte nötter.' },
  mjolk: { count: 2, said: 'Jag tål inte mjölk.', about: 'Tål inte mjölk.' },
  palsdjur: { count: 2, said: 'Jag tål inte pälsdjur, inte ens renar.', about: 'Tål inte pälsdjur, inte ens renar.' },
  saffran: { count: 1, said: 'Jag tål inte saffran.', about: 'Tål inte saffran.' },
  gran: { count: 1, said: 'Jag tål inte gran.', about: 'Tål inte gran.' },
  glitter: { count: 1, said: 'Jag tål inte glitter.', about: 'Tål inte glitter.' }
} as const

export type Allergy = keyof typeof ALLERGIES

export const allergyClip = (allergy: Allergy) => `samtal-allergi-${allergy}`

/** 30 rader, en per nisse: 10 med allergi och 20 utan. Blandas av den som lottar. */
export function allergyRows(): (Allergy | undefined)[] {
  const rows: (Allergy | undefined)[] = (Object.keys(ALLERGIES) as Allergy[]).flatMap(id => Array<Allergy>(ALLERGIES[id].count).fill(id))
  return Array.from({ length: 30 }, (_, i) => rows[i])
}

// Spel som sparades före #1148 har bara ja eller nej, och säger därför ingenting.
type Allergic = { id: string, allergy?: Allergy | boolean }

export function allergyOf(villagers: Allergic[] | undefined, id: string): Allergy | undefined {
  const allergy = villagers?.find(v => v.id === id)?.allergy
  return typeof allergy === 'string' ? allergy : undefined
}

export function saidInCall(villagers: Allergic[] | undefined, id: string) {
  const allergy = allergyOf(villagers, id)
  return allergy && { text: ALLERGIES[allergy].said, clip: allergyClip(allergy) }
}
