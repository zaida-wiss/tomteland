// Nissarnas egenheter i nivåer (#1270): delade med hälften, en fjärdedel och en åttondel, och en helt egen.
// Vem som har vad är fast för varje mysterium (#1269, ägaren 2026-12-30). Det gäller allergierna också.
// Namn och utseende ändras inte. TEXTERNA ÄR UTKAST.
import { allergyRows, type Allergy } from './allergies.js'
import { NISSE_IDS } from './nisseTexter.js'
type Egenhet = { yes?: string, no?: string, about: string }
type Level = { id: 'halv' | 'fjarde' | 'attondel' | 'unik', texts: Egenhet[] }

const likes = (what: string): Egenhet => ({ yes: `Den skyldige älskar ${what}.`, about: `Älskar ${what}.` })
const fears = (what: string): Egenhet =>
  ({ yes: `Den skyldige är rädd för ${what}.`, no: `Den skyldige är inte rädd för ${what}.`, about: `Rädd för ${what}.` })
const adores = (what: string): Egenhet => ({
  yes: `Den skyldige är överdrivet förtjust i ${what}.`, no: `Den skyldige är inte överdrivet förtjust i ${what}.`,
  about: `Överdrivet förtjust i ${what}.`
})
// Helt egen: bara nej-formen används, så att en mening sållar bort en enda och aldrig namnger någon.
const collects = (what: string): Egenhet => ({ no: `Den skyldige samlar inte på ${what}.`, about: `Samlar på ${what}.` })

export const LEVELS: Level[] = [
  { id: 'halv', texts: ['att sjunga', 'att dansa'].map(likes) },
  { id: 'fjarde', texts: ['gäss', 'mörkret', 'att bli kittlad', 'åskan'].map(fears) },
  { id: 'attondel', texts: ['knappar', 'rim', 'pussel', 'snöbollar', 'gungor', 'apelsiner', 'kramar', 'trummor'].map(adores) },
  { id: 'unik', texts: ['snäckor', 'släta stenar', 'frimärken', 'korkar', 'fjädrar', 'kapsyler', 'suddgummin', 'vykort',
    'visselpipor', 'nallar', 'skedar', 'kartor', 'flaggor', 'klistermärken', 'tygbitar', 'trådrullar', 'tärningar',
    'kritor', 'burkar', 'höstlöv', 'fröpåsar', 'bokmärken', 'gamla biljetter', 'paraplyer', 'kuvert', 'hattar',
    'glaskulor', 'snurror', 'pinnar', 'pappersbåtar'].map(collects) }
]

/** Grupp per nivå för varje nisse, i samma ordning som LEVELS. */
export type Egenheter = Record<string, number[]>

export const clueId = (level: number, group: number) => `egen-${LEVELS[level]!.id}-${group}`

export function drawEgenheter(nissar: readonly string[], draw: (size: number) => number): Egenheter {
  const egenheter: Egenheter = Object.fromEntries(nissar.map(id => [id, [] as number[]]))
  for (const [level, { texts }] of LEVELS.entries()) {
    const left = [...nissar]
    for (let i = 0; left.length; i++) egenheter[left.splice(draw(left.length), 1)[0]!]![level] = i % texts.length
  }
  return egenheter
}

// Samma följd av tal varje gång för samma frö (mulberry32), så att mysteriets egenheter inte ändras mellan spelen.
function seeded(seed: string) {
  let state = [...seed].reduce((hash, c) => Math.imul(hash ^ c.charCodeAt(0), 16777619), 2166136261)
  return (size: number) => {
    state = state + 0x6D2B79F5 | 0
    let t = Math.imul(state ^ state >>> 15, state | 1)
    t ^= t + Math.imul(t ^ t >>> 7, t | 61)
    return Math.floor(((t ^ t >>> 14) >>> 0) / 4294967296 * size)
  }
}

export const storyEgenheter = (story: string) => drawEgenheter(NISSE_IDS, seeded(story))

// Den skyldige får inte tåla dåligt det som förklaringen har hen nära.
const NEAR: Record<string, [culprit: string, allergy: Allergy]> = {
  disappearance: ['N17', 'palsdjur'], grot: ['N22', 'palsdjur'], julkulor: ['N08', 'gran'], guldpapper: ['N15', 'glitter']
}

export function storyAllergies(story: string): Record<string, Allergy | undefined> {
  const draw = seeded('allergi-' + story)
  const left = allergyRows()
  const result = Object.fromEntries(NISSE_IDS.map(id => [id, left.splice(draw(left.length), 1)[0]]))
  const [culprit, allergy] = NEAR[story] ?? []
  if (culprit && result[culprit] === allergy) {
    const other = NISSE_IDS.find(id => !result[id])!
    result[other] = allergy
    result[culprit] = undefined
  }
  return result
}
