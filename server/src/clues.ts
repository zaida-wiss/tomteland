// Ledtrådarna i samtalen (#904). Sanningen stannar här: en ledtråd säger bara vad den utesluter.
// TEXTERNA ÄR UTKAST, INTE GODKÄNDA (bara tonen och föremålens namn är godkända). Se kommentaren på #904.
import { ALLERGIES, type Allergy } from './allergies.js'
import { LEVELS, clueId, type Egenheter } from './egenheter.js'
import type { Solution } from './story-blocks.js'

export type Field = keyof Solution
/** En mening: vilka kandidater den utesluter. */
export type Clue = { id: string, field: Field, out: string[] }
export type Choices = Record<Field, string[]>

// En egenskap delar kandidaterna i grupper. Varje grupp har meningen som säger att svaret finns i den, och vid
// behov den som säger att det inte gör det. Går gruppen att tolka olika räknar meningen upp vad som är kvar (#1391).
// `about` skrivs upp i spelboken hos dem som har draget, när man har hört det: hårfärgen är svår att se på bilden.
type Group = { key: string, yes: string, no?: string, about?: string, members: string[] }
type Trait = { field: Field, groups: Group[] }
const ids = (list: string) => list.split(' ')

const TRAITS: Trait[] = [
  { field: 'culprit', groups: [
    { key: 'har-blont', yes: 'Den skyldige har blont hår.', no: 'Den skyldige har inte blont hår.', about: 'Har blont hår.', members: ids('N01 N03 N05 N12 N14 N15 N16 N17 N19 N20 N22 N23 N25 N29') },
    { key: 'har-rott', yes: 'Den skyldige har rött hår.', no: 'Den skyldige har inte rött hår.', about: 'Har rött hår.', members: ids('N04 N07 N09 N21 N24 N28 N30') },
    { key: 'har-brunt', yes: 'Den skyldige har brunt hår.', no: 'Den skyldige har inte brunt hår.', about: 'Har brunt hår.', members: ids('N02 N06 N08 N10 N11 N13 N27') },
    { key: 'har-inget', yes: 'Den skyldige har inget hår som syns.', no: 'Den skyldiges hår syns.', about: 'Har inget hår som syns.', members: ids('N18 N26') }
  ] },
  { field: 'culprit', groups: [
    { key: 'luva-rod', yes: 'Den skyldige har en röd luva.', no: 'Den skyldige har inte en röd luva.', about: 'Har en röd luva.', members: ids('N01 N02 N04 N05 N07 N08 N09 N10 N11 N12 N13 N14 N15 N16 N17 N18 N20 N22 N24 N25 N26 N28 N29') },
    { key: 'luva-gron', yes: 'Den skyldige har en grön luva.', no: 'Den skyldige har inte en grön luva.', about: 'Har en grön luva.', members: ids('N03 N06 N23 N27') },
    { key: 'luva-ljus', yes: 'Den skyldige har en ljus luva.', no: 'Den skyldige har inte en ljus luva.', about: 'Har en ljus luva.', members: ids('N19 N30') },
    { key: 'luva-brun', yes: 'Den skyldige har en brun luva.', no: 'Den skyldige har inte en brun luva.', about: 'Har en brun luva.', members: ids('N21') }
  ] },
  { field: 'culprit', groups: [
    { key: 'topp-bjallra', yes: 'Den skyldiges luva har en bjällra i toppen.', no: 'Den skyldiges luva har ingen bjällra i toppen.', about: 'Har en bjällra i luvans topp.', members: ids('N01 N04 N05 N06 N08 N14 N15 N16 N17 N20 N21 N23 N24 N25 N28') },
    { key: 'topp-tofs', yes: 'Den skyldiges luva har en tofs i toppen.', no: 'Den skyldiges luva har ingen tofs i toppen.', about: 'Har en tofs i luvans topp.', members: ids('N02 N03 N07 N09 N10 N11 N12 N13 N22 N30') },
    { key: 'topp-inget', yes: 'Den skyldiges luva har varken bjällra eller tofs i toppen.', no: 'Den skyldiges luva har en bjällra eller en tofs i toppen.', about: 'Har varken bjällra eller tofs i luvans topp.', members: ids('N18 N19 N26 N27 N29') }
  ] },
  { field: 'place', groups: [
    { key: 'plats-inne', yes: 'Spåren leder till en plats inomhus.', members: ['gamla biblioteket', 'verkstaden', 'kyrkan', 'bastun', 'pepparkaksbageriet', 'stallet', 'julpostkontoret'] },
    { key: 'plats-ute', yes: 'Spåren leder till en plats utomhus.', members: ['torget', 'skogsstigen', 'frusna sjön'] }
  ] },
  { field: 'place', groups: [
    { key: 'plats-liv', yes: 'Spåren leder dit det brukar vara liv och rörelse: torget, verkstaden, kyrkan, bageriet eller julpostkontoret.', members: ['torget', 'verkstaden', 'kyrkan', 'pepparkaksbageriet', 'julpostkontoret'] },
    { key: 'plats-lugn', yes: 'Spåren leder dit det brukar vara lugnt: biblioteket, skogsstigen, frusna sjön, bastun eller stallet.', members: ['gamla biblioteket', 'skogsstigen', 'frusna sjön', 'bastun', 'stallet'] }
  ] },
  { field: 'item', groups: [
    { key: 'sak-mjuk', yes: 'Saken som användes är mjuk.', members: ['rött band', 'vante', 'filt', 'strumpa'] },
    { key: 'sak-hard', yes: 'Saken som användes är hård.', members: ['lykta', 'bjällra', 'nyckel', 'pepparkaksform'] }
  ] },
  { field: 'item', groups: [
    { key: 'sak-inuti', yes: 'Saken som användes är lyktan, formen, vanten eller strumpan.', members: ['lykta', 'pepparkaksform', 'vante', 'strumpa'] },
    { key: 'sak-utan', yes: 'Saken som användes är bjällran, nyckeln, bandet eller filten.', members: ['bjällra', 'nyckel', 'rött band', 'filt'] }
  ] },
  { field: 'motive', groups: [
    { key: 'motiv-planerat', yes: 'Den skyldige busade eller ville något: få en kompis, ha samma sak, hjälpa till eller överraska.', members: ['Bus som gick fel', 'Ville få en kompis', 'Ville ha samma sak', 'Ville hjälpa till', 'Ville överraska'] },
    { key: 'motiv-plotsligt', yes: 'Den skyldige hade bråttom, var nyfiken, blev rädd, blev arg eller förstod fel.', members: ['Hade bråttom', 'Var nyfiken', 'Blev rädd', 'Blev arg', 'Förstod fel'] }
  ] },
  { field: 'motive', groups: [
    { key: 'motiv-kansla', yes: 'Den skyldige ville få en kompis, ville ha samma sak, var nyfiken, blev rädd eller blev arg.', members: ['Ville få en kompis', 'Ville ha samma sak', 'Var nyfiken', 'Blev rädd', 'Blev arg'] },
    { key: 'motiv-ingen-kansla', yes: 'Den skyldige hade bråttom, busade, ville hjälpa till, ville överraska eller förstod fel.', members: ['Hade bråttom', 'Bus som gick fel', 'Ville hjälpa till', 'Ville överraska', 'Förstod fel'] }
  ] }
]

// En kandidat som går bort, efter sitt värde i katalogen. Nissar sållas aldrig på namn, bara på egenheter (#1266).
// Alla ledtrådar är sanna. Några säger varifrån uppgiften kommer, så att man funderar på källan (ägaren 2026-12-30).
const FREE: Record<string, { id: string, text: string }> = {
  'torget': { id: 'fri-P01', text: 'Det var fullt med folk på torget hela kvällen. Spåren leder inte dit.' },
  'gamla biblioteket': { id: 'fri-P02', text: 'Biblioteket var låst den kvällen. Spåren leder inte dit.' },
  'skogsstigen': { id: 'fri-P03', text: 'Jag såg det själv: nysnön på skogsstigen var orörd. Spåren leder inte dit.' },
  'verkstaden': { id: 'fri-P04', text: 'I verkstaden var det städning hela kvällen. Spåren leder inte dit.' },
  'frusna sjön': { id: 'fri-P05', text: 'Letar du vid frusna sjön letar du fel. Spåren leder inte dit.' },
  'kyrkan': { id: 'fri-P06', text: 'Klockringaren har berättat att kören övade i kyrkan. Spåren leder inte dit.' },
  'bastun': { id: 'fri-P07', text: 'Städerskan har berättat att bastun var kall och stängd. Spåren leder inte dit.' },
  'pepparkaksbageriet': { id: 'fri-P08', text: 'Bagaren stod vid ugnen hela tiden. Spåren leder inte till bageriet.' },
  'stallet': { id: 'fri-P09', text: 'Stallpojken har berättat att han letat i varje bås. Spåren leder inte till stallet.' },
  'julpostkontoret': { id: 'fri-P10', text: 'Postmästaren räknade paket hela kvällen. Spåren leder inte till julpostkontoret.' },
  'lykta': { id: 'fri-F01', text: 'Lyktan hängde orörd på sin krok. Det var inte lyktan.' },
  'bjällra': { id: 'fri-F02', text: 'Det var inte bjällran som användes, det är säkert.' },
  'nyckel': { id: 'fri-F03', text: 'Tomtemor har själv sagt att nyckeln låg kvar i hennes ficka. Det var inte nyckeln.' },
  'pepparkaksform': { id: 'fri-F04', text: 'Pepparkaksformen var full av intorkad deg. Det var inte formen.' },
  'rött band': { id: 'fri-F05', text: 'Bandet satt kvar på sin rulle. Det var inte bandet.' },
  'vante': { id: 'fri-F06', text: 'Vanten låg och torkade, blöt och glömd. Det var inte vanten.' },
  'filt': { id: 'fri-F07', text: 'Filten låg på en sovande katt hela kvällen. Det var inte filten.' },
  'strumpa': { id: 'fri-F08', text: 'Strumpan hängde kvar vid spisen. Det var inte strumpan.' },
  'Hade bråttom': { id: 'fri-M01', text: 'Klockan spelade ingen roll. Det var inte för att någon hade bråttom.' },
  'Bus som gick fel': { id: 'fri-M02', text: 'Ingen hörde något fniss. Det var inte menat som ett bus.' },
  'Ville få en kompis': { id: 'fri-M03', text: 'Det handlade inte om att få en ny kompis.' },
  'Ville ha samma sak': { id: 'fri-M04', text: 'Det handlade inte om att vilja ha en likadan sak.' },
  'Ville hjälpa till': { id: 'fri-M05', text: 'Det var inte mest för att hjälpa till.' },
  'Var nyfiken': { id: 'fri-M06', text: 'Det var inte för att någon var nyfiken.' },
  'Ville överraska': { id: 'fri-M07', text: 'Ingen ropade överraskning. Det var inte mest för att överraska.' },
  'Blev rädd': { id: 'fri-M08', text: 'Ingen hörde något skrik. Det var inte för att någon blev rädd.' },
  'Blev arg': { id: 'fri-M09', text: 'Ingen hörde några arga ord. Det var inte för att någon blev arg.' },
  'Förstod fel': { id: 'fri-M10', text: 'Det var inte bara ett missförstånd.' }
}

export const PSST = 'Psst … jag har hört något.'
// Tjuvkika utan något nytt (ägaren 2026-12-31, #1364). Samma text står på mobilen.
const NO_NEW = 'Här fanns det inga nya ledtrådar att hämta tyvärr.'
const TEXTS: Record<string, string> = Object.fromEntries([
  // Bara i spel som sparades före #1391.
  ['plats-varm', 'Det hände där det är varmt och skönt.'], ['plats-kall', 'Det hände där man måste ha mössan på.'],
  ...TRAITS.flatMap(trait => trait.groups.flatMap(group =>
    [[group.key, group.yes], ...group.no ? [['inte-' + group.key, group.no]] : []])),
  ...Object.values(FREE).map(free => [free.id, free.text])
])

/** Det som skrivs upp om nissarna när man har hört en ledtråd om hår eller luva: vilka som har draget. */
export function visibleTrait(clueId: string) {
  const key = clueId.replace(/^inte-/, '')
  return TRAITS.flatMap(trait => trait.groups).find(group => group.key === key && group.about)
}

export const sentence = (id: string) => TEXTS[id] ?? 'Det var inte ' + id.replace(/^fri-/, '') + '.'
export const clueText = (clues: Clue[]) => clues.map(clue => sentence(clue.id)).join(' ')
/** Klippen som läser en ledtråd, sammanfogade med plus. */
export const clueClip = (clues: Clue[]) => ['psst', ...clues.map(clue => clue.id)].map(id => 'ledtrad-' + id).join('+')

/** Manus för de förinspelade nissrösterna (scripts/voice.mjs). */
export function clueManuscript(): Record<string, string> {
  return Object.fromEntries([['ledtrad-psst', PSST], ['ledtrad-inga-nya', NO_NEW], ...Object.entries(TEXTS).map(([id, text]) => ['ledtrad-' + id, text])])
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

for (const [level, { texts }] of LEVELS.entries()) {
  for (const [group, { yes, no }] of texts.entries()) {
    if (yes) TEXTS[clueId(level, group)] = yes
    if (no) TEXTS['inte-' + clueId(level, group)] = no
  }
}

// De delade nivåerna sållar som andra drag. Den helt egna tar bort en i taget.
const egenTraits = (egenheter: Egenheter, culprits: string[]): Trait[] => LEVELS.slice(0, -1).map((level, i) => ({
  field: 'culprit', groups: level.texts.map(({ yes, no }, group) => ({
    key: clueId(i, group), yes: yes!, ...no && { no }, members: culprits.filter(id => egenheter[id]![i] === group)
  }))
}))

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
function shared(trait: Trait, choices: string[], solution: string, decoy: string, draw: Draw): Clue | undefined {
  const rest = (group: Group) => choices.filter(value => !group.members.includes(value))
  const both = trait.groups.find(group => group.members.includes(solution) && group.members.includes(decoy))
  if (both) return { id: both.key, field: trait.field, out: rest(both) }
  const neither = trait.groups.filter(group => group.no && !group.members.includes(solution) && !group.members.includes(decoy)
    && group.members.some(value => choices.includes(value)))
  const group = neither[draw(neither.length || 1)]
  return group && { id: 'inte-' + group.key, field: trait.field, out: choices.filter(value => group.members.includes(value)) }
}

// Lockkandidaten: den som liknar svaret mest. Samma för alla, så att delade ledtrådar aldrig löser fältet i förväg.
function lure(field: Field, choices: string[], solution: string, traits: Trait[], draw: Draw) {
  const own = traits.filter(trait => trait.field === field)
  const alike = (value: string) => own.filter(trait => trait.groups.some(g => g.members.includes(value) && g.members.includes(solution))).length
  const others = choices.filter(value => value !== solution)
  const best = Math.max(...others.map(alike))
  const closest = others.filter(value => alike(value) === best)
  return closest[draw(closest.length)]!
}

// En spelares meningar för ett fält: först drag, sedan en i taget tills bara svaret och lockkandidaten står kvar.
// Ingen mening får vara överflödig, så att den säger något nytt i vilken ordning den än hörs.
function facts(field: Field, choices: string[], solution: string, decoy: string, clues: Clue[], single: (value: string) => Clue) {
  const left = new Set(choices.filter(value => value !== solution && value !== decoy))
  let result: Clue[] = []
  const add = (clue: Clue) => {
    if (!clue.out.some(value => left.has(value))) return
    clue.out.forEach(value => left.delete(value))
    result.push(clue)
  }
  clues.forEach(add)
  for (const value of [...left]) add(single(value))
  for (const clue of [...result].reverse()) {
    const others = new Set(result.filter(other => other !== clue).flatMap(other => other.out))
    if (clue.out.every(value => others.has(value))) result = result.filter(other => other !== clue)
  }
  return result
}

// Meningarna om att den skyldige inte hör till en grupp: varje sållar bara bort några.
const ruledOut = (trait: Trait, choices: string[], solution: string, decoy: string): Clue[] => trait.groups
  .filter(group => group.no && !group.members.includes(solution) && !group.members.includes(decoy))
  .map(group => ({ id: 'inte-' + group.key, field: trait.field, out: choices.filter(value => group.members.includes(value)) }))

export const CALLS = 9

// Alla sanna meningar, så att allt som behövs går att köpa (#1328). Ingen mening sållar bort mer än hälften av nissarna.
function bankOf(choices: Choices, solution: Solution, traits: Trait[],
  single: (field: Field) => (value: string) => Clue): Clue[] {
  const grouped = traits.flatMap(({ field, groups }) => groups.flatMap((group): Clue[] => {
    if (group.members.includes(solution[field])) {
      return [{ id: group.key, field, out: choices[field].filter(value => !group.members.includes(value)) }]
    }
    return group.no ? [{ id: 'inte-' + group.key, field, out: choices[field].filter(value => group.members.includes(value)) }] : []
  }))
  const singles = (Object.keys(choices) as Field[]).flatMap(field =>
    choices[field].filter(value => value !== solution[field]).map(single(field)))
  const all = [...grouped, ...singles].filter(({ field, out }) => out.length
    && (field !== 'culprit' || out.length <= Math.ceil(choices.culprit.length / 2)))
  return [...new Map(all.map(clue => [clue.id, clue])).values()]
}

export type Deal = {
  /** Varje mening som kan sägas i spelet, efter sitt ID. */
  clues: Record<string, Clue>
  /** Alla samtal som delas ut, som mening-ID:n: en mening var (#1328). Lika samtal står en gång. Sparade spel kan ha flera. */
  calls: string[][]
  /** Varje spelares nio samtal i ordning, som platser i `calls`. */
  order: Record<string, number[]>
  /** Banken (#1266): alla sanna meningar som går att köpa. Saknas i sparade spel. */
  bank?: string[]
}

/**
 * Nio egna samtal till var och en (#1266), med en kort mening i varje (#1328). De fria räcker inte: de sållar
 * aldrig bort lockkandidaterna, inte ens när alla delar med sig. Resten går att köpa ur banken.
 */
export function createCalls(choices: Choices, solution: Solution, players: string[], draw: Draw,
  egenheter: Egenheter, allergies?: Allergies): Deal {
  const [half, ...shares] = egenTraits(egenheter, choices.culprit) as [Trait, ...Trait[]]
  // Utöver egenheterna: det som syns på nissen och allergin.
  const other = [...TRAITS.filter(trait => trait.field === 'culprit'),
    ...allergies ? [allergyTrait(allergies, choices.culprit)] : []]
  const traits = [...TRAITS, half, ...shares, ...allergies ? [allergyTrait(allergies, choices.culprit)] : []]
  const fields = Object.keys(choices) as Field[]
  const decoys = Object.fromEntries(fields.map(field =>
    [field, lure(field, choices[field], solution[field], traits, draw)])) as Record<Field, string>
  const single = (field: Field) => (value: string): Clue => {
    if (field !== 'culprit') return free(field, value)
    const level = LEVELS.length - 1
    return { id: 'inte-' + clueId(level, egenheter[value]![level]!), field, out: [value] }
  }
  const deal: Deal = { clues: {}, calls: [], order: {} }
  const seen = new Map<string, number>()
  const save = (clue: Clue) => {
    deal.clues[clue.id] = clue
    if (!seen.has(clue.id)) seen.set(clue.id, deal.calls.push([clue.id]) - 1)
    return seen.get(clue.id)!
  }
  // Vem sållas på egenheterna: hälften på en gång, sedan några i taget. Vad, var och varför får ett drag var.
  const sifting = (field: Field): Clue[] => {
    const solved = solution[field], decoy = decoys[field]
    const pick = (trait: Trait) => shared(trait, choices[field], solved, decoy, draw)
    if (field !== 'culprit') return shuffle(traits.filter(t => t.field === field), draw).map(pick).filter(c => !!c).slice(0, 1)
    const first = pick(half)
    // Bara drag som tar bort några få, så att ingen mening löser för mycket på en gång.
    const [visible] = shuffle(other.flatMap(trait => ruledOut(trait, choices.culprit, solved, decoy)).filter(c => c.out.length <= 8), draw)
    const some = shuffle(shares.flatMap(trait => ruledOut(trait, choices.culprit, solved, decoy)), draw).slice(0, 3)
    return [...first ? [first] : [], ...some, ...visible ? [visible] : []]
  }
  const forSale = bankOf(choices, solution, traits, single)
  // Bara i små provkataloger räcker en spelares meningar inte till nio: då fylls det på, aldrig om lockkandidaterna.
  const spares = forSale.filter(clue => !clue.out.includes(decoys[clue.field]))
  for (const player of players) {
    const own = fields.flatMap(field => facts(field, choices[field], solution[field], decoys[field], sifting(field), single(field)))
    // De fria är de som sållar mest, lottade bland lika, i egen ordning. Ingen av dem säger samma sak som en annan.
    // Vid lika går den skyldiges egenheter före, så att de är huvudvägen dit.
    const rank = (a: Clue, b: Clue) => b.out.length - a.out.length || Number(b.field === 'culprit') - Number(a.field === 'culprit')
    const strongest = shuffle(own, draw).sort(rank).slice(0, CALLS)
    const taken = new Set(strongest.map(clue => clue.id))
    strongest.push(...spares.filter(clue => !taken.has(clue.id)).slice(0, CALLS - strongest.length))
    deal.order[player] = shuffle(strongest, draw).map(save)
  }
  deal.bank = shuffle(forSale, draw).map(clue => {
    deal.clues[clue.id] = clue
    return clue.id
  })
  return deal
}
