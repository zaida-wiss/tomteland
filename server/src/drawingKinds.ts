import { DRAWING_WORDS } from './drawingWords.js'

// De lättaste motiven att rita och känna igen (rita-gissa.md). Ett barn som ritar får ett av dem.
export const EASY: readonly string[] = [
  'Sol', 'Måne', 'Moln', 'Regnbåge', 'Blixt', 'Träd', 'Blomma', 'Löv', 'Berg', 'Hus',
  'Dörr', 'Fönster', 'Säng', 'Stol', 'Bord', 'Lampa', 'Klocka', 'Bok', 'Kopp', 'Glas',
  'Sked', 'Gaffel', 'Katt', 'Gris', 'Kanin', 'Orm', 'Fisk', 'Sköldpadda', 'Fjäril', 'Spindel',
  'Snigel', 'Mask', 'Nyckelpiga', 'Mus', 'Äpple', 'Banan', 'Päron', 'Jordgubbe', 'Körsbär', 'Morot',
  'Svamp', 'Ägg', 'Ost', 'Korv', 'Pizza', 'Glass', 'Tårta', 'Klubba', 'Bil', 'Båt',
  'Tåg', 'Tält', 'Väg', 'Boll', 'Ballong', 'Hjärta', 'Hand', 'Öga', 'Mun', 'Byxor',
  'Tröja', 'Hatt', 'Glasögon', 'Paraply', 'Knapp', 'Ring', 'Krona', 'Nyckel', 'Stege', 'Flagga',
  'Brev', 'Spöke', 'Julgran', 'Julklapp', 'Julgranskula', 'Pepparkaka', 'Pepparkaksgubbe', 'Snögubbe', 'Snöboll', 'Snöflinga',
  'Ljus', 'Julstrumpa', 'Tomteluva', 'Polkagriskäpp'
]

// Kategorierna följer ordlistans ordning (RITA_GISSA_ORD.md): sista numret i varje avsnitt.
const LAST: [number, string][] = [
  [35, 'djur'], [65, 'mat'], [109, 'hemmet'], [128, 'fordon och vägar'], [145, 'natur'], [155, 'kroppen'], [170, 'kläder'],
  [216, 'saker'], [243, 'julpynt'], [267, 'julmat'], [288, 'julfirande'], [316, 'vinter']
]

const KINDS = new Map(DRAWING_WORDS.map((word, index) => [word, LAST.find(([last]) => index < last)![1]]))
// De nya orden (#1291) står sist bland vardagsorden. Frukten och grönsakerna bland dem är mat.
for (const word of ['Apelsin', 'Zucchini', 'Palsternacka', 'Lime', 'Persika', 'Plommon']) KINDS.set(word, 'mat')
export const category = (word: string) => KINDS.get(word)!
