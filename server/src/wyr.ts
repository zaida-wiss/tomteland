import { randomInt } from 'node:crypto'

// "Would you rather": första minispelet. Alla placerar sig själva hemligt och gissar var en slumpad, unik nissekompis
// placerar sig. När alla har svarat avslöjas var alla stod och vilka gissningar som träffade.
// Frågornas innehåll är inte beslutat: texterna nedan är tillfälliga jultexter att byta ut (förslag i docs/specs/WYR_QUESTION_BANK_DRAFT.md).
// Fem svarsrutor, en per Big Five-drag, alltid i samma ordning som TRAITS: svar nummer n ger ett poäng åt drag n.
export const TRAITS = ['Öppenhet', 'Plikttrogenhet', 'Extraversion', 'Vänlighet', 'Lugn'] as const
export type Options = [string, string, string, string, string]
export type Question = { text: string, options: Options }

export const QUESTIONS: Question[] = [
  { text: 'Vad gör du helst en snöig julkväll?', options: ['Hittar på en ny saga', 'Bakar pepparkakor efter receptet', 'Ordnar en stor snölek', 'Hjälper grannen med snön', 'Kurar lugnt vid brasan'] },
  { text: 'Vilken julgåva vill du helst få?', options: ['Något jag aldrig sett förut', 'En almanacka med plats för allt', 'Biljett till julfesten', 'Något jag kan ge vidare', 'En mjuk filt'] },
  { text: 'Vad gör du på julfesten?', options: ['Berättar en påhittad saga', 'Dukar fram och håller ordning', 'Leder alla lekarna', 'Frågar hur alla mår', 'Sitter nära brasan och njuter'] },
  { text: 'Renen vill inte flyga. Vad gör du?', options: ['Provar något helt nytt', 'Går efter listan steg för steg', 'Ropar på alla så vi hjälps åt', 'Klappar renen och väntar snällt', 'Andas lugnt, det ordnar sig'] },
  { text: 'Pepparkakshuset rasar. Vad gör du?', options: ['Bygger ett konstigt, nytt hus', 'Bygger om det exakt likadant', 'Bjuder in alla att bygga', 'Delar med mig av det som finns', 'Skrattar och tar det lugnt'] },
  { text: 'Någon fuskar i leken. Vad gör du?', options: ['Hittar på nya regler', 'Säger att regeln måste följas', 'Gör det till ett stort skämt', 'Låter det vara så ingen blir ledsen', 'Bryr mig inte, det är bara en lek'] },
  { text: 'Du får en hemsk julklapp. Vad gör du?', options: ['Undrar vad den kan bli till', 'Skriver ner vem som gav den', 'Visar upp den för alla', 'Tackar och blir glad ändå', 'Skakar på axlarna'] },
  { text: 'Hur vill du fira nyår i byn?', options: ['Prova något jag aldrig gjort', 'Med en plan i god tid', 'Med fest och många vänner', 'Med familjen och grannarna', 'Med en tyst, lugn kväll'] }
]

export type Wyr = {
  index: number
  stage: 'placing' | 'reveal'
  /** Spelarens eget val (0–4) i den här frågan. */
  picks: Record<string, number>
  /** Spelarens gissning (0–4) om kompisens val. */
  guesses: Record<string, number>
  /** Varje spelares nissekompis att gissa om: unik och aldrig spelaren själv. */
  buddies: Record<string, string>
  /** Efter avslöjandet: spelare som har tryckt på nästa fråga. Spelet går vidare när alla är klara. */
  ready: string[]
  /** Poäng per Big Five-drag (ordning enligt TRAITS), uppsummerade över alla frågor. Aldrig synliga för spelarna. */
  scores: Record<string, number[]>
}

// Förskjutning av en slumpad ordning: ingen får sig själv och ingen får samma kompis som någon annan.
export function buddiesFor(players: string[]): Record<string, string> {
  const shuffled = [...players]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return Object.fromEntries(shuffled.map((player, i) => [player, shuffled[(i + 1) % shuffled.length]]))
}

export function startWyr(players: string[], index = 0, scores: Record<string, number[]> = {}): Wyr {
  return { index, stage: 'placing', picks: {}, guesses: {}, buddies: buddiesFor(players), ready: [], scores }
}

const valid = (n: number) => Number.isInteger(n) && n >= 0 && n < TRAITS.length

/** `required` är de spelare som spelet väntar på (anslutna och kvar). */
export function answer(wyr: Wyr, player: string, pick: number, guess: number, required: string[]): Wyr | undefined {
  if (wyr.stage !== 'placing' || !valid(pick) || !valid(guess) || !(player in wyr.buddies) || player in wyr.picks) return
  const picks = { ...wyr.picks, [player]: pick }
  const mine = wyr.scores[player] ?? TRAITS.map(() => 0)
  const scores = { ...wyr.scores, [player]: mine.map((points, trait) => points + (trait === pick ? 1 : 0)) }
  const updated = { ...wyr, picks, scores, guesses: { ...wyr.guesses, [player]: guess } }
  return settleWyr(updated, required)
}

/** Avslöjar när alla som krävs har svarat. */
export function settleWyr(wyr: Wyr, required: string[]): Wyr {
  const waiting = required.filter(p => p in wyr.buddies)
  return wyr.stage === 'placing' && waiting.length > 0 && waiting.every(p => p in wyr.picks) ? { ...wyr, stage: 'reveal' } : wyr
}

/** Träffar: den som gissade rätt om var kompisen stod. Bara kompisar som har svarat räknas. */
export function hits(wyr: Wyr): { guesser: string, buddy: string }[] {
  return Object.entries(wyr.guesses).flatMap(([guesser, guess]) => {
    const buddy = wyr.buddies[guesser]
    return buddy in wyr.picks && wyr.picks[buddy] === guess ? [{ guesser, buddy }] : []
  })
}

/** Markerar att spelaren är klar efter avslöjandet. Bara en gång och bara efter avslöjandet. */
export function markReady(wyr: Wyr, player: string): Wyr | undefined {
  if (wyr.stage !== 'reveal' || !(player in wyr.buddies) || wyr.ready.includes(player)) return
  return { ...wyr, ready: [...wyr.ready, player] }
}

/** Alla som spelet väntar på är klara. Utan någon att vänta på går det inte vidare av sig självt. */
export function everyoneReady(wyr: Wyr, required: string[]): boolean {
  const waiting = required.filter(p => p in wyr.buddies)
  return wyr.stage === 'reveal' && waiting.length > 0 && waiting.every(p => wyr.ready.includes(p))
}

/** Nästa fråga, 'klar' efter den sista, eller undefined om frågan inte har avslöjats än. */
export function next(wyr: Wyr, players = Object.keys(wyr.buddies)): Wyr | 'klar' | undefined {
  if (wyr.stage !== 'reveal') return
  return wyr.index + 1 >= QUESTIONS.length ? 'klar' : startWyr(players, wyr.index + 1, wyr.scores)
}
