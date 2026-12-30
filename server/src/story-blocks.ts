import type { Tone } from '@tomteland/shared'
export type { Tone }
type Event = 'murder' | 'disappearance' | 'theft' | 'kidnapping'

export type Solution = { culprit: string, item: string, place: string, motive: string }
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
    roles: ['hjälper till hos', 'är granne med'],
    alarm: reports[event],
    finale: 'finale-' + event + '-' + tone,
    villagers: ['bagaren', 'postbudet', 'snickaren'],
    // De åtta föremålen (ägaren 2026-12-27). Att de gäller också vuxna är en tolkning, inte bekräftad.
    items: ['lykta', 'bjällra', 'nyckel', 'pepparkaksform', 'rött band', 'vante', 'filt', 'strumpa'],
    places: ['torget', 'gamla biblioteket', 'skogsstigen', 'verkstaden', 'frusna sjön',
      'kyrkan', 'bastun', 'pepparkaksbageriet', 'stallet', 'julpostkontoret'],
    motives: ['Hade bråttom', 'Bus som gick fel', 'Ville få en kompis', 'Ville ha samma sak', 'Ville hjälpa till',
      'Var nyfiken', 'Ville överraska', 'Blev rädd', 'Blev arg', 'Förstod fel'],
    sides: ['kakbak', 'körövning'], hints: ['delad-ledtråd']
  })))
}
