import type { Tone } from '@tomteland/shared'
import { LOSNINGAR } from './losningar.js'
import { NISSAR } from './nisseTexter.js'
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
  /** Fast vad, var och varför (#1275). Utan den lottas de. */
  answer?: Solution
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

// Familjens mysterier utöver de två första (#1265). Lösningen är fast (losningar.ts), så texten
// nämner varken föremålet, motivet eller någon nisse. Allt i larmet är sant. Sorten är stöld, som bara styr bilden.
const childStories: [story: string, title: string, alarm: string][] = [
  ['ishal', 'Hålet i isen', 'Det är ett runt hål i isen på frusna sjön! Klockorna ringde hela kvällen, så ingen hörde något.'],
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
  ['ballonger', 'Ballongerna', 'Alla ballonger till julfesten har tappat luften!'],
  ['gokur', 'Det tysta gökuret', 'Gökuret har slutat ropa!'],
  ['julbock', 'Julbocken', 'Julbocken står inte på sin plats!'],
  ['guldpapper', 'Guldpappret', 'Allt julpynt av guldpapper är borta!'],
  ['spark', 'Sparktåget', 'Alla sparkar i byn är hopknutna till ett enda långt tåg!'],
  ['brev', 'Det tjocka brevet', 'Det har dykt upp ett brev som är tjockt som en limpa!'],
  ['kalsonger', 'Långkalsongerna', 'Tomtens röda långkalsonger är borta!'],
  ['pip', 'Det mystiska pipet', 'Det piper någonstans och ingen vet varifrån!']
]

const titles: Record<Event, string> = {
  theft: 'Säcken med julklappar', disappearance: 'Renen med bjällran', kidnapping: 'Renvaktaren', murder: 'Mordet'
}

const events: Event[] = [...familyEvents, 'murder', 'kidnapping']
const tones: Tone[] = ['family', 'traditional', 'playful']
const answer = (story: string) => {
  const found = LOSNINGAR[story]
  return found && { answer: { culprit: found[0], item: found[1], place: found[2], motive: found[3] } }
}

/** Hur det gick till. Skriven för mysteriets skyldige, så ett gammalt sparat spel med en annan får ingen. Bara servern, tills någon har vunnit. */
export function explanation(story: string, culprit: string): string | undefined {
  const found = LOSNINGAR[story]
  return found && found[0] === culprit ? found[4].replaceAll('{vem}', NISSAR[culprit]!.namn) : undefined
}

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
      ...shared, ...answer(event), id: tone + '-' + event, tone, event, story: event, title: titles[event],
      alarm: reports[event], finale: 'finale-' + event + '-' + tone
    }))),
    ...childStories.map<Pack>(([story, title, alarm]) => ({
      ...shared, ...answer(story), id: 'family-' + story, tone: 'family', event: 'theft', story, title,
      alarm, finale: 'finale-theft-family'
    }))
  ]
}
