import type { Tone } from '@tomteland/shared'
export type { Tone }
type Event = 'murder' | 'disappearance' | 'theft' | 'kidnapping'

export type Solution = { culprit: string, item: string, place: string, motive: string }
export type ClueTemplate = {
  id: string
  /** Minispelet (1–10) efter vilket ledtråden kan nås. */
  round: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10
  kind: 'fact' | 'rumour'
  field: keyof Solution
  audience: 'shared' | 'individual'
}

// A pack is a compatibility group. Every choice in it works with every
// other choice in that group. Split packs to express narrower conditions.
export type Pack = {
  id: string
  tone: Tone
  event: Event
  villagers: string[]
  items: string[]
  places: string[]
  motives: string[]
  sides: string[]
  hints: string[]
  roles: string[]
  clues: ClueTemplate[]
  alarm: string
  finale: string
}

export type Catalogue = { intro: string, packs: Pack[] }

// Development content only. Authored, reviewed story packages follow in #11.
const familyEvents: Event[] = ['disappearance', 'theft']
const reports = {
  theft: 'Någon har stulit säcken med julklappar!',
  disappearance: 'Renen med den gyllene bjällran är försvunnen!',
  kidnapping: 'Någon har fört bort renvaktaren!',
  murder: 'Ett mord har skett i Tomteland!'
}

const events: Event[] = [...familyEvents, 'murder', 'kidnapping']
const tones: Tone[] = ['family', 'traditional', 'playful']
export const sampleCatalogue: Catalogue = {
  intro: 'julbestyr',
  packs: tones.flatMap(tone => (tone === 'family' ? familyEvents : events).map<Pack>(event => ({
    id: tone + '-' + event, tone, event,
    clues: [
      { id: 'mummel', round: 1, kind: 'rumour', field: 'place', audience: 'shared' },
      { id: 'iakttagelse', round: 1, kind: 'fact', field: 'item', audience: 'individual' },
      { id: 'föremålsfynd', round: 3, kind: 'fact', field: 'item', audience: 'shared' },
      { id: 'spår', round: 5, kind: 'fact', field: 'place', audience: 'shared' },
      { id: 'avsikt', round: 7, kind: 'fact', field: 'motive', audience: 'shared' },
      { id: 'vittne', round: 10, kind: 'fact', field: 'culprit', audience: 'shared' }
    ],
    roles: ['hjälper till hos', 'är granne med'],
    alarm: reports[event],
    finale: 'finale-' + event + '-' + tone,
    villagers: ['bagaren', 'postbudet', 'snickaren'],
    items: ['band', 'korg', 'lykta'],
    places: ['torget', 'gamla biblioteket', 'skogsstigen', 'verkstaden', 'frusna sjön',
      'kyrkan', 'bastun', 'pepparkaksbageriet', 'stallet', 'julpostkontoret'],
    motives: tone === 'family' ? ['Hade bråttom', 'Bus som gick fel', 'Ville få en kompis',
      'Ville ha samma sak', 'Ville hjälpa till', 'Var nyfiken', 'Ville överraska',
      'Blev rädd', 'Blev arg', 'Förstod fel'] : ['misstag', 'bus', 'avund'],
    sides: ['kakbak', 'körövning'], hints: ['delad-ledtråd']
  })))
}
