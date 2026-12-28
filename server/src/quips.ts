import { randomInt } from 'node:crypto'
import type { Game, RoundContext } from './engine.js'
import { NISSE_NAMES } from './profiles.js'
import type { Trouble } from './race.js'

// #1108: berättaren skojar när någon åker ut. Förinspelat, utan namn och aldrig hånfullt. Skridskoloppet har skämt om
// snödrivan, skridskobanan med hinder har egna för det man krockade med. Banorna delar inga repliker.
const SKAMT = {
  drivan: [
    'Hoppsan! Där blev det en snöängel, med näsan först.',
    'Oj då! Snödrivan ville visst ha en stor kram.',
    'Duns i drivan! Nu har byn fått en ny snögubbe.',
    'Titta! Nu letas det julklappar djupt nere i snön.',
    'En fin landning. Mjuk, vit och alldeles lagom kall.',
    'Hihi! Nu sticker bara tomteluvan upp ur snön.',
    'Snödrivan tackar för besöket. Välkommen tillbaka!',
    'Pladask! Ingen fara, snö är Tomtelands mjukaste kudde.'
  ],
  'krasch-line': [
    'Oj! Du fastnade visst bland julstrumporna.',
    'Rakt in i tvätten! Nu blir det att hänga på tork.',
    'Hoppsan! Klädlinan ville visst ha en strumpa till.'
  ],
  'krasch-branch': [
    'En stor kram från granen! Nu doftar mössan av barr.',
    'Prassel och pling! Försökte du bli julgranspynt?',
    'Granbågen sa hej, och hej blev det.'
  ],
  'krasch-hole': [
    'Plums! Det var ett kallt litet fotbad.',
    'Oj, oj! Ville du hälsa på fiskarna?',
    'Plask! Nu behövs torra strumpor och varm choklad.'
  ],
  'krasch-drift': [
    'Puff! Mitt i snöhögen, med fart och allt.',
    'Snöhögen stod alldeles stilla. Det gjorde inte du.',
    'Ett snöigt stopp! Borsta av nästippen och försök igen.'
  ]
}
type Sort = keyof typeof SKAMT
/** Tipsen till den som inte får fart i loppet, efter orsaken. */
const TIPS: Record<Trouble | 'still', [id: string, text: string]> = {
  still: ['berattare-tips-still', 'Ett litet tips! Gunga från sida till sida, så tar du fart.'],
  small: ['berattare-tips-sma', 'Ett litet tips! Gunga lite längre åt sidorna.'],
  unseen: ['berattare-tips-syns', 'Ett litet tips! Backa lite, så att kameran ser dig.']
}

const ids = (sort: Sort) => SKAMT[sort].map((_, i) => `berattare-${sort}-${i + 1}`)
export const quipManuscript = (): Record<string, string> =>
  Object.fromEntries([...(Object.keys(SKAMT) as Sort[]).flatMap(sort => ids(sort).map((id, i) => [id, SKAMT[sort][i]!] as const)), ...Object.values(TIPS),
    ...NISSE_NAMES.map((name, i) => [`berattare-namn-${i + 1}`, `${name}!`] as const)])

/** Klippet med nissenamnet, som sägs före repliken. Ett eget namn har inget klipp. */
export function nameClip(name?: string) {
  const i = name === undefined ? -1 : NISSE_NAMES.indexOf(name)
  return i < 0 ? undefined : `berattare-namn-${i + 1}`
}

/** Så länge en replik får ligga osagd (tyst TV) innan en ny avåkning får en ny. */
const STUCK = 10000

/** `done`: TV:n har sagt klart. `player`: vem repliken gäller. Nissenamnet sägs först, och namnet syns stort på TV:n. */
export type Quip = { clip: string, at: number, done?: true, player?: string }

// Den första som just åkte ut: i loppet, eller på hinderbanan med det hen krockade med.
function fallen(before: Game, after: Game): { sort: Sort, player: string } | undefined {
  const { race, skating } = after
  const off = race && Object.entries(race.racers).find(([p, r]) => r.out && !before.race?.racers[p]?.out)
  if (off) return { sort: 'drivan', player: off[0] }
  const crash = skating && Object.entries(skating.skaters).find(([p, s]) => s.out && !before.skating?.skaters[p]?.out)
  if (crash) return { sort: `krasch-${crash[1].out!.kind}`, player: crash[0] }
}

/** Lottar en replik när någon åker ut. Medan en sägs byts den inte, och samma kommer aldrig två gånger i rad. */
export function comment(before: Game, after: Game, context: RoundContext): Game {
  const fall = fallen(before, after)
  const last = after.quip
  const busy = !!last && !last.done && context.now - last.at < STUCK
  const tip = after.race?.tip
  // Ett tips får vänta på sin tur, men ett fallskämt går före ett tips.
  if (!fall) return tip && !busy && tip.at !== before.race?.tip?.at ? { ...after, quip: { clip: TIPS[tip.cause][0], at: context.now, player: tip.player } } : after
  // Ett skämt som sägs byts inte, men ett tips får avbrytas.
  if (busy && !last.clip.startsWith('berattare-tips-')) return after
  const pool = ids(fall.sort).filter(id => id !== last?.clip)
  const clip = pool[(context.draw ?? randomInt)(pool.length)]!
  return { ...after, quip: { clip, at: context.now, player: fall.player } }
}
