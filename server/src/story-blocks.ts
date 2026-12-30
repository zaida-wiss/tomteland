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
  /** Vilket mysterium det är. Flera kan ha samma sorts händelse (#1265); berättarklippen heter efter detta. */
  story: string
  title: string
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

// Familjens mysterier utöver de två första (#1265). Skyldig, föremål, plats och motiv lottas fritt i alla, så texten
// nämner inget av dem och ingen nisse. Allt i larmet är sant. Sorten är stöld, som bara styr bilden.
const childStories: [story: string, title: string, alarm: string][] = [
  ['ishal', 'Hålet i isen', 'Det är ett runt hål i den stora isfiguren! Klockorna ringde hela kvällen, så ingen hörde något.'],
  ['morotsnasa', 'Snögubbens näsa', 'Snögubben har blivit av med sin morotsnäsa!'],
  ['grot', 'Den tomma grytan', 'Den stora grytan med julgröt är alldeles tom!'],
  ['skaggkam', 'Skäggkammen', 'Tomtens stora skäggkam är borta!'],
  ['stovel', 'Den ensamma stöveln', 'Tomten hittar bara en av sina två stövlar!'],
  ['onskelista', 'Den långa önskelistan', 'Tomtens långa önskelista är borta!'],
  ['karameller', 'Karamellskålen', 'Skålen med julkarameller är alldeles tom!'],
  ['russin', 'Russinen', 'Alla russin är borta från lussekatterna!'],
  ['mustasch', 'Mustaschen', 'Någon har målat en stor mustasch på tavlan med tomten!'],
  ['julkulor', 'Julkulorna', 'Alla julkulor har flyttats och ligger i en enda stor hög!'],
  ['sagobok', 'Sagans sista sida', 'Sista sidan i julsagoboken är borta!'],
  ['skumtomtar', 'Skumtomtarna', 'Skumtomtarna på fatet har försvunnit!'],
  ['kalke', 'Den röda kälken', 'Den röda kälken står inte där den brukar!'],
  ['trahast', 'Trähästen', 'Den lilla leksakshästen av trä är borta!'],
  ['etiketter', 'Namnlapparna', 'Alla namnlappar på julklapparna har bytt plats!'],
  ['noter', 'Julsången', 'Noterna till julsången är borta!'],
  ['fotavtryck', 'De gröna fotavtrycken', 'Små gröna fotavtryck går runt hela julbordet!'],
  ['kalender', 'Julkalendern', 'Alla luckor i julkalendern är öppnade i förväg!'],
  ['snurra', 'Julsnurran', 'Den stora julsnurran har slutat snurra!'],
  ['snobollar', 'Snöbollshögen', 'Högen med sparade snöbollar har blivit en vattenpöl!'],
  ['ballonger', 'Ballongerna', 'Alla ballonger till julfesten har tappat luften!']
]

const titles: Record<Event, string> = {
  theft: 'Säcken med julklappar', disappearance: 'Renen med bjällran', kidnapping: 'Renvaktaren', murder: 'Mordet'
}

const events: Event[] = [...familyEvents, 'murder', 'kidnapping']
const tones: Tone[] = ['family', 'traditional', 'playful']
// Det som är gemensamt för alla mysterier: allt som kan lottas går ihop med alla.
const shared = {
  roles: ['hjälper till hos', 'är granne med'],
  villagers: ['bagaren', 'postbudet', 'snickaren'],
  // De åtta föremålen (ägaren 2026-12-27). Att de gäller också vuxna är en tolkning, inte bekräftad.
  items: ['lykta', 'bjällra', 'nyckel', 'pepparkaksform', 'rött band', 'vante', 'filt', 'strumpa'],
  places: ['torget', 'gamla biblioteket', 'skogsstigen', 'verkstaden', 'frusna sjön',
    'kyrkan', 'bastun', 'pepparkaksbageriet', 'stallet', 'julpostkontoret'],
  motives: ['Hade bråttom', 'Bus som gick fel', 'Ville få en kompis', 'Ville ha samma sak', 'Ville hjälpa till',
    'Var nyfiken', 'Ville överraska', 'Blev rädd', 'Blev arg', 'Förstod fel'],
  sides: ['kakbak', 'körövning'], hints: ['delad-ledtråd']
}

export const sampleCatalogue: Catalogue = {
  intro: 'julbestyr',
  packs: [
    ...tones.flatMap(tone => (tone === 'family' ? familyEvents : events).map<Pack>(event => ({
      ...shared, id: tone + '-' + event, tone, event, story: event, title: titles[event],
      alarm: reports[event], finale: 'finale-' + event + '-' + tone
    }))),
    ...childStories.map<Pack>(([story, title, alarm]) => ({
      ...shared, id: 'family-' + story, tone: 'family', event: 'theft', story, title,
      alarm, finale: 'finale-theft-family'
    }))
  ]
}
