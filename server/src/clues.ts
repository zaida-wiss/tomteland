// Ledtrådarna i samtalen (#904). Sanningen stannar här: en ledtråd säger bara vad den utesluter.
// TEXTERNA ÄR UTKAST, INTE GODKÄNDA (bara tonen och föremålens namn är godkända). Se kommentaren på #904.
import { ALLERGIES, type Allergy } from './allergies.js'
import type { Solution } from './story-blocks.js'

export type Field = keyof Solution
/** En mening: vilka kandidater den utesluter. */
export type Clue = { id: string, field: Field, out: string[] }
export type Choices = Record<Field, string[]>

// En egenskap delar kandidaterna i grupper. Varje grupp har meningen som säger att svaret finns i den, och vid
// behov den som säger att det inte gör det.
type Group = { key: string, yes: string, no?: string, members: string[] }
type Trait = { field: Field, groups: Group[] }
const ids = (list: string) => list.split(' ')

const TRAITS: Trait[] = [
  { field: 'culprit', groups: [
    { key: 'har-blont', yes: 'Den skyldige har blont hår.', no: 'Den skyldige har inte blont hår.', members: ids('N01 N03 N05 N12 N14 N15 N16 N17 N19 N20 N22 N23 N25 N29') },
    { key: 'har-rott', yes: 'Den skyldige har rött hår.', no: 'Den skyldige har inte rött hår.', members: ids('N04 N07 N09 N21 N24 N28 N30') },
    { key: 'har-brunt', yes: 'Den skyldige har brunt hår.', no: 'Den skyldige har inte brunt hår.', members: ids('N02 N06 N08 N10 N11 N13 N27') },
    { key: 'har-inget', yes: 'Den skyldige har inget hår som syns.', no: 'Den skyldiges hår syns.', members: ids('N18 N26') }
  ] },
  { field: 'culprit', groups: [
    { key: 'luva-rod', yes: 'Den skyldige har en röd luva.', no: 'Den skyldige har inte en röd luva.', members: ids('N01 N02 N04 N05 N07 N08 N09 N10 N11 N12 N13 N14 N15 N16 N17 N18 N20 N22 N24 N25 N26 N28 N29') },
    { key: 'luva-gron', yes: 'Den skyldige har en grön luva.', no: 'Den skyldige har inte en grön luva.', members: ids('N03 N06 N23 N27') },
    { key: 'luva-ljus', yes: 'Den skyldige har en ljus luva.', no: 'Den skyldige har inte en ljus luva.', members: ids('N19 N30') },
    { key: 'luva-brun', yes: 'Den skyldige har en brun luva.', no: 'Den skyldige har inte en brun luva.', members: ids('N21') }
  ] },
  { field: 'culprit', groups: [
    { key: 'topp-bjallra', yes: 'Det hänger en bjällra på den skyldiges luva.', no: 'Det hänger ingen bjällra på den skyldiges luva.', members: ids('N01 N04 N05 N06 N08 N14 N15 N16 N17 N20 N21 N23 N24 N25 N28') },
    { key: 'topp-tofs', yes: 'Den skyldiges luva har en tofs.', no: 'Den skyldiges luva har ingen tofs.', members: ids('N02 N03 N07 N09 N10 N11 N12 N13 N22 N30') },
    { key: 'topp-inget', yes: 'Den skyldiges luva har varken bjällra eller tofs.', no: 'Den skyldiges luva har en bjällra eller en tofs.', members: ids('N18 N19 N26 N27 N29') }
  ] },
  { field: 'place', groups: [
    { key: 'plats-varm', yes: 'Det hände där det är varmt och skönt.', members: ['gamla biblioteket', 'verkstaden', 'bastun', 'pepparkaksbageriet', 'stallet', 'julpostkontoret'] },
    { key: 'plats-kall', yes: 'Det hände där man måste ha mössan på.', members: ['torget', 'skogsstigen', 'frusna sjön', 'kyrkan'] }
  ] },
  { field: 'place', groups: [
    { key: 'plats-liv', yes: 'Det hände där det brukar vara liv och rörelse.', members: ['torget', 'verkstaden', 'kyrkan', 'pepparkaksbageriet', 'julpostkontoret'] },
    { key: 'plats-lugn', yes: 'Det hände där det brukar vara lugnt.', members: ['gamla biblioteket', 'skogsstigen', 'frusna sjön', 'bastun', 'stallet'] }
  ] },
  { field: 'item', groups: [
    { key: 'sak-mjuk', yes: 'Saken som användes är mjuk.', members: ['rött band', 'vante', 'filt', 'strumpa'] },
    { key: 'sak-hard', yes: 'Saken som användes är hård.', members: ['lykta', 'bjällra', 'nyckel', 'pepparkaksform'] }
  ] },
  { field: 'item', groups: [
    { key: 'sak-inuti', yes: 'Man kan stoppa något inuti saken.', members: ['lykta', 'pepparkaksform', 'vante', 'strumpa'] },
    { key: 'sak-utan', yes: 'Man kan inte stoppa något inuti saken.', members: ['bjällra', 'nyckel', 'rött band', 'filt'] }
  ] },
  { field: 'motive', groups: [
    { key: 'motiv-planerat', yes: 'Det var något någon hade tänkt ut i förväg.', members: ['Bus som gick fel', 'Ville få en kompis', 'Ville ha samma sak', 'Ville hjälpa till', 'Ville överraska'] },
    { key: 'motiv-plotsligt', yes: 'Det hände plötsligt, utan någon plan.', members: ['Hade bråttom', 'Var nyfiken', 'Blev rädd', 'Blev arg', 'Förstod fel'] }
  ] },
  { field: 'motive', groups: [
    { key: 'motiv-kansla', yes: 'En stark känsla låg bakom.', members: ['Ville få en kompis', 'Ville ha samma sak', 'Var nyfiken', 'Blev rädd', 'Blev arg'] },
    { key: 'motiv-ingen-kansla', yes: 'Det var ingen stark känsla bakom.', members: ['Hade bråttom', 'Bus som gick fel', 'Ville hjälpa till', 'Ville överraska', 'Förstod fel'] }
  ] }
]

// En kandidat som går bort: nissen efter sitt ID, det andra efter sitt värde i katalogen.
const FREE: Record<string, { id: string, text: string }> = {
  N01: { id: 'fri-N01', text: 'Kanel gräddade bullar hemma hela kvällen. Det var inte Kanel.' },
  N02: { id: 'fri-N02', text: 'Gran satt tyst och väntade tillsammans med en vän hela kvällen. Det var inte Gran.' },
  N03: { id: 'fri-N03', text: 'Knäck berättade skämt, och alla som lyssnade såg hen där. Det var inte Knäck.' },
  N04: { id: 'fri-N04', text: 'Snö undersökte hur en gammal klocka fungerar, med grannen, hela kvällen. Det var inte Snö.' },
  N05: { id: 'fri-N05', text: 'Lingon diskuterade högljutt med grannen hela kvällen. Det var inte Lingon.' },
  N06: { id: 'fri-N06', text: 'Peppar löste ett klurigt pussel vid köksbordet, mitt framför sin mamma. Det var inte Peppar.' },
  N07: { id: 'fri-N07', text: 'Stjärna visade sina resebilder för hela familjen. Det var inte Stjärna.' },
  N08: { id: 'fri-N08', text: 'Frost städade sina lådor hemma och grannen såg det. Det var inte Frost.' },
  N09: { id: 'fri-N09', text: 'Mistel hjälpte en främling att hitta hem. Det var inte Mistel.' },
  N10: { id: 'fri-N10', text: 'Kotte lagade en trasig stol och hamrade hela kvällen. Det var inte Kotte.' },
  N11: { id: 'fri-N11', text: 'Glögg höll en ensam granne sällskap hela kvällen. Det var inte Glögg.' },
  N12: { id: 'fri-N12', text: 'Björk var på en lång promenad i grannbyn med en kompis. Det var inte Björk.' },
  N13: { id: 'fri-N13', text: 'Tistel säger att hen var hemma, och hen ljuger aldrig. Det var inte Tistel.' },
  N14: { id: 'fri-N14', text: 'Mandel satt och ställde frågor till sin mormor hela kvällen. Det var inte Mandel.' },
  N15: { id: 'fri-N15', text: 'Natt tittade på stjärnorna tillsammans med en vän. Det var inte Natt.' },
  N16: { id: 'fri-N16', text: 'Kardemumma gjorde om sitt julkort tills det blev helt rätt. Det var inte Kardemumma.' },
  N17: { id: 'fri-N17', text: 'Polka dansade för full publik hela kvällen. Det var inte Polka.' },
  N18: { id: 'fri-N18', text: 'Enris höll sitt löfte och var barnvakt hela kvällen. Det var inte Enris.' },
  N19: { id: 'fri-N19', text: 'Ljus hjälpte två kompisar att bli sams igen. Det var inte Ljus.' },
  N20: { id: 'fri-N20', text: 'Skymning somnade i soffan bredvid sin syster, mitt i sina funderingar. Det var inte Skymning.' },
  N21: { id: 'fri-N21', text: 'Krydda drog skämt vid middagsbordet hela kvällen. Det var inte Krydda.' },
  N22: { id: 'fri-N22', text: 'Mossa satt hos ett sjukt djur och gick ingenstans. Det var inte Mossa.' },
  N23: { id: 'fri-N23', text: 'Kola visade upp sina konster för många som tittade på. Det var inte Kola.' },
  N24: { id: 'fri-N24', text: 'Måne nattade de små och satt kvar hos dem. Det var inte Måne.' },
  N25: { id: 'fri-N25', text: 'Pärla pyntade sitt fönster och alla såg hen därinne. Det var inte Pärla.' },
  N26: { id: 'fri-N26', text: 'Järnek bar tunga lådor åt en granne hela kvällen. Det var inte Järnek.' },
  N27: { id: 'fri-N27', text: 'Saffran ville plötsligt ha en snöbollsfest och var med hela tiden. Det var inte Saffran.' },
  N28: { id: 'fri-N28', text: 'Glitter pratade i telefon i flera timmar. Det var inte Glitter.' },
  N29: { id: 'fri-N29', text: 'Halm byggde en tokig uppfinning hemma medan syskonen hejade. Det var inte Halm.' },
  N30: { id: 'fri-N30', text: 'Julros satt hos en förkyld vän hela kvällen. Det var inte Julros.' },
  'torget': { id: 'fri-P01', text: 'Det var fullt med folk på torget hela kvällen. Det hände inte där.' },
  'gamla biblioteket': { id: 'fri-P02', text: 'Biblioteket var låst den kvällen. Det hände inte där.' },
  'skogsstigen': { id: 'fri-P03', text: 'På skogsstigen låg nysnö utan ett enda spår. Det hände inte där.' },
  'verkstaden': { id: 'fri-P04', text: 'I verkstaden var det städning hela kvällen. Ingen såg något. Det hände inte där.' },
  'frusna sjön': { id: 'fri-P05', text: 'Isen på sjön var avspärrad. Det hände inte där.' },
  'kyrkan': { id: 'fri-P06', text: 'I kyrkan övade kören hela kvällen. Det hände inte där.' },
  'bastun': { id: 'fri-P07', text: 'Bastun var kall och stängd. Det hände inte där.' },
  'pepparkaksbageriet': { id: 'fri-P08', text: 'Bagaren stod vid ugnen hela tiden. Det hände inte i bageriet.' },
  'stallet': { id: 'fri-P09', text: 'Renarna sov lugnt hela natten. Det hände inte i stallet.' },
  'julpostkontoret': { id: 'fri-P10', text: 'Postmästaren räknade paket hela kvällen. Det hände inte på julpostkontoret.' },
  'lykta': { id: 'fri-F01', text: 'Lyktan hängde orörd på sin krok. Det var inte lyktan.' },
  'bjällra': { id: 'fri-F02', text: 'Bjällran har inte hörts en enda gång. Det var inte bjällran.' },
  'nyckel': { id: 'fri-F03', text: 'Nyckeln låg kvar i tomtemors ficka. Det var inte nyckeln.' },
  'pepparkaksform': { id: 'fri-F04', text: 'Pepparkaksformen var full av intorkad deg. Det var inte formen.' },
  'rött band': { id: 'fri-F05', text: 'Bandet satt kvar på sin rulle. Det var inte bandet.' },
  'vante': { id: 'fri-F06', text: 'Vanten låg och torkade, blöt och glömd. Det var inte vanten.' },
  'filt': { id: 'fri-F07', text: 'Filten låg på en sovande katt hela kvällen. Det var inte filten.' },
  'strumpa': { id: 'fri-F08', text: 'Strumpan hängde kvar vid spisen. Det var inte strumpan.' },
  'Hade bråttom': { id: 'fri-M01', text: 'Ingen hade bråttom den kvällen. Det var inte därför.' },
  'Bus som gick fel': { id: 'fri-M02', text: 'Det var inget bus. Det var någonting annat.' },
  'Ville få en kompis': { id: 'fri-M03', text: 'Den skyldige har redan många vänner. Det handlade inte om att få en kompis.' },
  'Ville ha samma sak': { id: 'fri-M04', text: 'Den skyldige har en likadan sak själv. Det var inte för att vilja ha samma.' },
  'Ville hjälpa till': { id: 'fri-M05', text: 'Ingen hade bett om hjälp. Det var inte för att hjälpa.' },
  'Var nyfiken': { id: 'fri-M06', text: 'Den skyldige visste redan hur det såg ut. Det var inte nyfikenhet.' },
  'Ville överraska': { id: 'fri-M07', text: 'Det fanns ingen att överraska. Det var inte därför.' },
  'Blev rädd': { id: 'fri-M08', text: 'Den skyldige var inte rädd. Det var inte därför.' },
  'Blev arg': { id: 'fri-M09', text: 'Den skyldige nynnade och var glad. Det var inte ilska.' },
  'Förstod fel': { id: 'fri-M10', text: 'Den skyldige förstod precis. Det var inget missförstånd.' }
}

export const PSST = 'Psst … jag har hört något.'
const TEXTS: Record<string, string> = Object.fromEntries([
  ...TRAITS.flatMap(trait => trait.groups.flatMap(group =>
    [[group.key, group.yes], ...group.no ? [['inte-' + group.key, group.no]] : []])),
  ...Object.values(FREE).map(free => [free.id, free.text])
])

export const sentence = (id: string) => TEXTS[id] ?? 'Det var inte ' + id.replace(/^fri-/, '') + '.'
export const clueText = (clues: Clue[]) => clues.map(clue => sentence(clue.id)).join(' ')
/** Klippen som läser en ledtråd, sammanfogade med plus. */
export const clueClip = (clues: Clue[]) => ['psst', ...clues.map(clue => clue.id)].map(id => 'ledtrad-' + id).join('+')

/** Manus för de förinspelade nissrösterna (scripts/voice.mjs). */
export function clueManuscript(): Record<string, string> {
  return Object.fromEntries([['ledtrad-psst', PSST], ...Object.entries(TEXTS).map(([id, text]) => ['ledtrad-' + id, text])])
}

const free = (field: Field, value: string): Clue => ({ id: FREE[value]?.id ?? 'fri-' + value, field, out: [value] })

/** Vilken allergi varje nisse har i det här spelet (#1148). Utan allergi: inget värde. */
export type Allergies = Record<string, Allergy | undefined>

// Vad nissen inte tål, i meningarna "Den skyldige tål inte …".
const ALLERGENS: Record<Allergy, string> = { notter: 'nötter', mjolk: 'mjölk', palsdjur: 'pälsdjur', saffran: 'saffran', gran: 'gran', glitter: 'glitter' }
const NONE = 'Den skyldige har ingen allergi.'
const SOME = 'Den skyldige har en allergi.'
for (const id of Object.keys(ALLERGIES) as Allergy[]) {
  TEXTS['allergi-' + id] = `Den skyldige tål inte ${ALLERGENS[id]}.`
  TEXTS['inte-allergi-' + id] = `Den skyldige tål ${ALLERGENS[id]}.`
}
TEXTS['allergi-ingen'] = NONE
TEXTS['inte-allergi-ingen'] = SOME

function allergyTrait(allergies: Allergies, culprits: string[]): Trait {
  return { field: 'culprit', groups: [...Object.keys(ALLERGIES) as Allergy[], undefined].map(allergy => {
    const key = 'allergi-' + (allergy ?? 'ingen')
    return { key, yes: TEXTS[key]!, no: TEXTS['inte-' + key]!, members: culprits.filter(id => allergies[id] === allergy) }
  }) }
}

/** Hur många lösningar som går ihop med ledtrådarna. */
export function possibilities(choices: Choices, clues: Clue[]) {
  return (Object.keys(choices) as Field[]).reduce((product, field) => {
    const out = new Set(clues.filter(clue => clue.field === field).flatMap(clue => clue.out))
    return product * choices[field].filter(value => !out.has(value)).length
  }, 1)
}

type Draw = (size: number) => number
function shuffle<T>(values: T[], draw: Draw) {
  const result = [...values]
  for (let i = result.length - 1; i > 0; i--) {
    const j = draw(i + 1)
    const value = result[i]!
    result[i] = result[j]!
    result[j] = value
  }
  return result
}

// Meningen om en egenskap som stämmer både på svaret och på lockkandidaten.
function shared(trait: Trait, choices: string[], solution: string, decoy: string): Clue | undefined {
  const rest = (group: Group) => choices.filter(value => !group.members.includes(value))
  const both = trait.groups.find(group => group.members.includes(solution) && group.members.includes(decoy))
  if (both) return { id: both.key, field: trait.field, out: rest(both) }
  const neither = trait.groups.filter(group => group.no && !group.members.includes(solution) && !group.members.includes(decoy))
    .map(group => ({ id: 'inte-' + group.key, field: trait.field, out: choices.filter(value => group.members.includes(value)) }))
  return neither.sort((a, b) => b.out.length - a.out.length)[0]
}

// Fakta för ett fält: egenskaper och namn som tar bort allt utom svaret och en lockkandidat, och sist den.
function narrow(field: Field, choices: string[], solution: string, draw: Draw, extra: Trait[]) {
  const traits = [...TRAITS, ...extra].filter(trait => trait.field === field)
  const alike = (value: string) => traits.filter(trait => trait.groups.some(g => g.members.includes(value) && g.members.includes(solution))).length
  const others = choices.filter(value => value !== solution)
  const best = Math.max(...others.map(alike))
  const closest = others.filter(value => alike(value) === best)
  const decoy = closest[draw(closest.length)]!
  const left = new Set(others.filter(value => value !== decoy))
  const facts: Clue[] = []
  const add = (clue?: Clue) => {
    if (!clue || !clue.out.some(value => left.has(value))) return
    clue.out.forEach(value => left.delete(value))
    facts.push(clue)
  }
  for (const trait of shuffle(traits, draw)) add(shared(trait, choices, solution, decoy))
  for (const value of [...left]) add(free(field, value))
  return { facts, last: free(field, decoy) }
}

export const CALLS = 9

/** De nio ledtrådarna: fem med det mesta, sedan en lockkandidat i taget. Den sista löser föremålet. */
export function createCalls(choices: Choices, solution: Solution, draw: Draw, allergies?: Allergies): Clue[][] {
  const extra = allergies ? [allergyTrait(allergies, choices.culprit)] : []
  const fields = Object.fromEntries((Object.keys(choices) as Field[])
    .map(field => [field, narrow(field, choices[field], solution[field], draw, extra)])) as Record<Field, ReturnType<typeof narrow>>
  const facts = shuffle(Object.values(fields).flatMap(field => field.facts), draw)
  // Ett litet utbud kan ge färre fakta än samtal. Då bekräftar resten något redan uteslutet.
  const spare = confirmations({ calls: [facts] })
  while (facts.length < 5 && spare.length) facts.push(spare.shift()!)
  const calls: Clue[][] = Array.from({ length: 5 }, () => [])
  // Längsta meningen först, alltid till det kortaste samtalet, så att inget samtal blir en vägg av text på en liten mobil.
  const length = (call: Clue[]) => clueText(call).length
  for (const fact of [...facts].sort((a, b) => length([b]) - length([a]))) {
    [...calls].sort((a, b) => length(a) - length(b))[0]!.push(fact)
  }
  const late = shuffle([fields.culprit.last, fields.motive.last, fields.place.last], draw)
  return [...calls, ...late.map(clue => [clue]), [fields.item.last]]
}

/** Samma ledtrådar i egen ordning för var och en. Den sista kommer sist för alla. */
export function createOrder(players: string[], draw: Draw): Record<string, number[]> {
  return Object.fromEntries(players.map(player =>
    [player, [...shuffle([0, 1, 2, 3, 4], draw), ...shuffle([5, 6, 7], draw), 8]]))
}

/** Sådant egenskaperna redan har uteslutit, som ett köpt samtal kan bekräfta när inget nytt finns att sälja. */
export function confirmations({ calls }: { calls: Clue[][] }): Clue[] {
  const facts = calls.flat()
  const named = new Set(facts.filter(clue => clue.id.startsWith('fri-')).flatMap(clue => clue.out))
  const out = new Set(facts.filter(clue => clue.field === 'culprit').flatMap(clue => clue.out))
  return [...out].filter(value => !named.has(value)).map(value => free('culprit', value))
}
