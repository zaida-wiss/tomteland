// Samma fraser som i docs/specs/minispel/REAKTIONSFOTO_FRASER.md. reaction-game.test.ts håller dem lika.
// Grupperade efter den väntade reaktionen (rubrikerna i specen). Ett spel tar aldrig två ur samma grupp (#530).
const GROUPS: Record<string, string[]> = {
  'Jätteglad': [
    'Du har vunnit en livstidsförbrukning av pepparkakor, och din lärare eller chef måste bära hem dem!',
    'Tomten ringer: från och med nu är det förbjudet för dig att städa.',
    'Du öppnar paketet, och det är en egen ren som kan diska!',
    'Du får godis till frukost, enligt lag.'
  ],
  'Rädd': [
    'Granen reser sig upp, borstar av sig barren och säger: ”Nu är det min tur att pynta dig.”',
    'Du ska sätta dig på toaletten, och en tomte tittar upp: ”Upptaget!”',
    'Julskinkan öppnar ett öga och viskar ditt namn.',
    'Snögubben står närmare huset varje gång du tittar ut.'
  ],
  'Äcklad': [
    'Du får en stor, blöt puss av en ren som just har ätit surströmming.',
    'Farfar rör om i gröten med sin gamla strumpa. ”Det ger smak!”',
    'Du hittar ett plåster i lussekatten. Det är inte ditt.',
    'Tomten lånar din tandborste, till skägget. Och till stöveln.'
  ],
  'Förvånad': [
    'Katten reser sig på bakbenen, rättar till slipsen och säger: ”Vi måste prata.”',
    'Du öppnar kylskåpet, och där sitter en pingvin och äter din matlåda.',
    'Mormor lyfter hela granen med en hand och frågar var du vill ha den.',
    'Du nyser, och ut flyger en domherre.'
  ],
  'Ledsen': [
    'Du har byggt ett pepparkakshus i sju timmar. Hunden åt det på sju sekunder.',
    'Du tappar glassen. En mås tar den. Måsen skrattar åt dig.',
    'Du får ett jättestort paket. Det är luft i det. Bara luft.'
  ],
  'Arg': [
    'Någon har bitit i varenda pralin i asken och lagt tillbaka dem.',
    'Nissen har knutit ihop dina skosnören. Med grannens. Och grannen sprang.',
    'Någon säger ”jag har inte rört ditt godis”, med hela munnen full av ditt godis.'
  ],
  'Trött': [
    'Klockan är fyra på morgonen, och tomtens hela blåsorkester övar i ditt sovrum.',
    'Farbror Bengt visar bild nummer åttahundra från sin resa till en parkeringsplats.'
  ],
  'Jättekallt': [
    'Du sätter dig på ett utedass, och sitsen är gjord av is.',
    'En pingvin kryper in under din tröja för att värma fötterna.'
  ],
  'Surt eller starkt': [
    'Du biter i en citron som har badat i ättika och är sur på dig personligen.',
    'Du tog en stor sked grön glass. Det var wasabi.'
  ],
  'Har ont': [
    'Du trampar på en byggkloss, hoppar på ett ben och landar på en till.'
  ],
  'Hålla sig för skratt': [
    'Det är knäpptyst i kyrkan. Då pruttar prästen.'
  ],
  'Generad': [
    'Du vinkar glatt till någon. Det var en skyltdocka. Alla såg det.',
    'Du har sjungit högt i duschen i en timme. Hela tomteverkstaden applåderar utanför dörren.',
    'Du har gått runt hela dagen med kalsongerna utanpå byxorna.'
  ],
  'Misstänksam': [
    'Renen säger att den inte vet vart alla morötter tog vägen. Den rapar orange.',
    'Nissen bjuder på en bulle, fnissar och backar långsamt ut ur rummet.',
    'Paketet har ditt namn på sig. Det morrar.'
  ]
}

export const PHRASES = Object.values(GROUPS).flat()

export const reactionType = (phrase: string) => Object.keys(GROUPS).find(name => GROUPS[name]!.includes(phrase))!

export const reactionClip = (phrase: string) => `reaktion-${PHRASES.indexOf(phrase) + 1}`

/** Manuset för nissrösten (#929). TV:n säger också vad man ska göra (#1407). */
export const reactionManuscript = (): Record<string, string> => ({
  ...Object.fromEntries(PHRASES.map(phrase => [reactionClip(phrase), phrase])),
  'reaktion-ta-bild': 'Visa reaktionen. Ta en bild med mobilen.',
  'reaktion-rosta': 'Rösta på mobilen.',
  'reaktion-vem': 'Vem reagerade bäst?'
})
