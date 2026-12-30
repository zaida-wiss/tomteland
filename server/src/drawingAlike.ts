// Förväxlingsbara motiv i Rita-gissa (rita-gissa.md). Ord i samma grupp får aldrig ligga på samma hand,
// så att ett felsvar aldrig kan vara ”helt rätt” (ägaren 2026-12-27). Ett ord får stå i flera grupper.
export const ALIKE: readonly (readonly string[])[] = [
  ['Tomte', 'Nisse'],
  ['Tomteluva', 'Nisseluva', 'Mössa', 'Hatt', 'Keps'],
  ['Träd', 'Gran', 'Julgran'],
  ['Julgransljus', 'Ljus', 'Adventsljusstake', 'Tändsticka', 'Marschall'],
  ['Julgransstjärna', 'Adventsstjärna', 'Stjärnfall'],
  ['Adventskrans', 'Julkrans', 'Luciakrona', 'Krona'],
  ['Girland', 'Glitter'],
  ['Hjärta', 'Julhjärta', 'Pepparkakshjärta'],
  ['Pepparkaka', 'Pepparkaksgubbe', 'Pepparkakshjärta', 'Pepparkakshus'],
  ['Lucia', 'Luciakrona', 'Luciatåg'],
  ['Stjärngosse', 'Stjärngossestrut'],
  ['Glögg', 'Glöggmugg', 'Kopp', 'Mugg', 'Tekanna'],
  ['Glas', 'Glögg'],
  ['Brasa', 'Eldstad', 'Vedträ'],
  ['Lampa', 'Lykta', 'Snölykta'],
  ['Snöboll', 'Snölykta', 'Snöfort', 'Iglo'],
  ['Snöboll', 'Snöbollskrig'],
  ['Snöängel', 'Ängel'],
  ['Spade', 'Snöskyffel'],
  ['Pulka', 'Kälke', 'Släde'],
  ['Skidor', 'Skidbacke', 'Skidlift'],
  ['Berg', 'Skidbacke'],
  ['Ren', 'Renhorn'],
  ['Julklapp', 'Presentpapper'],
  ['Brev', 'Julkort', 'Önskelista'],
  ['Papper', 'Brev', 'Presentpapper', 'Önskelista', 'Bok'],
  ['Tavla', 'Julkort'],
  ['Strumpa', 'Julstrumpa'],
  ['Dörr', 'Nissedörr', 'Julkrans'],
  ['Hus', 'Pepparkakshus', 'Tomteverkstad', 'Kyrka', 'Iglo'],
  ['Korv', 'Prinskorv'],
  ['Bröd', 'Smörgås'],
  ['Klubba', 'Polkagris', 'Polkagriskäpp'],
  ['Gris', 'Marsipangris'],
  ['Boll', 'Julgranskula'],
  ['Burk', 'Kakburk'],
  ['Flaska', 'Termos'],
  ['Tomtesäck', 'Ryggsäck', 'Väska'],
  ['Häst', 'Åsna'],
  ['Björn', 'Isbjörn'],
  ['Fisk', 'Haj', 'Val'],
  ['Skor', 'Stövlar', 'Gummistövel'],
  ['Klänning', 'Kjol'],
  ['Tröja', 'Täckjacka'],
  ['Båt', 'Segelbåt', 'Ubåt'],
  ['Bil', 'Lastbil', 'Brandbil', 'Snöplog', 'Traktor'],
  ['Cykel', 'Motorcykel', 'Sparkcykel'],
  ['Dator', 'TV'],
  ['Moln', 'Regn'],
  ['Blomma', 'Ros', 'Solros'],
  ['Sjö', 'Strand'],
  // Sedda när bilderna granskades för 40 alternativ (#1189).
  ['Lucia', 'Luciatåg', 'Ängel', 'Stjärngosse'],
  ['Pepparkaka', 'Köttbulle'],
  ['Spik', 'Skruv'],
  ['Sudd', 'Tvål'],
  ['Kakform', 'Julgransstjärna', 'Adventsstjärna']
]

const TWINS = new Map<string, Set<string>>()
for (const group of ALIKE) for (const word of group) TWINS.set(word, new Set([...TWINS.get(word) ?? [], ...group]))

export const alike = (a: string, b: string) => a !== b && !!TWINS.get(a)?.has(b)

// Ord som liknar varandra i form och färg men går att skilja åt (ägaren 2026-12-30, #1291). De vuxna ser dem ihop.
export const SIMILAR: readonly (readonly [string, string])[] = [
  ['Apelsin', 'Boll'], ['Zucchini', 'Gurka'], ['Palsternacka', 'Morot'], ['Badring', 'Munk'], ['Ratt', 'Badring'],
  ['Parasoll', 'Paraply'], ['Pensel', 'Tandborste'], ['Slev', 'Sked'], ['Lime', 'Citron'], ['Persika', 'Äpple'],
  ['Mugg', 'Hink'], ['Plommon', 'Ägg'], ['Gummistövel', 'Strumpa'], ['Förstoringsglas', 'Spegel'], ['Visp', 'Ballong'],
  ['Fjäder', 'Löv']
]

export const lookalikes = (word: string) => SIMILAR.flatMap(([a, b]) => a === word ? [b] : b === word ? [a] : [])
