// Nissarnas egenheter i nivåer (#1270): delade med hälften, en fjärdedel och en åttondel, och en helt egen.
// Vem som har vad lottas för varje mysterium (#1269). Namn och utseende ändras inte. TEXTERNA ÄR UTKAST.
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
