import { randomInt } from 'node:crypto'

// "Would you rather": första minispelet. Alla placerar sig själva hemligt och gissar var en slumpad, unik nissekompis
// placerar sig. När alla har svarat avslöjas var alla stod och vilka gissningar som träffade.
// Frågornas innehåll är inte beslutat: texterna nedan är tillfälliga jultexter att byta ut.
export type Question = { text: string, options: [string, string, string, string] }

export const QUESTIONS: Question[] = [
  { text: 'Vad gör du helst en snöig julkväll?', options: ['Bakar pepparkakor', 'Åker pulka', 'Läser vid brasan', 'Bygger en snölykta'] },
  { text: 'Vilken julgåva vill du helst få?', options: ['En stickad tomtemössa', 'En burk hemlagad knäck', 'En bok om nissar', 'Ett par skridskor'] },
  { text: 'Vem vill du helst vara på julfesten?', options: ['Den som berättar sagor', 'Den som dukar fram maten', 'Den som leder lekarna', 'Den som sitter nära brasan'] },
  { text: 'Vad vill du helst slippa?', options: ['Sjunga ensam inför alla', 'Gå ut i snöstormen', 'Diska efter julbordet', 'Vara vaken hela natten'] },
  { text: 'Hur tar du dig fram i byn?', options: ['Till fots genom snön', 'På skidor', 'Med renens släde', 'Jag stannar hemma'] },
  { text: 'Vad lyser upp din jul mest?', options: ['Ljusstakar i fönstret', 'Granens ljusslinga', 'Lyktor längs vägen', 'Brasans sken'] },
  { text: 'Vilken doft är mest jul?', options: ['Kanel', 'Julgran', 'Glögg', 'Nybakat bröd'] },
  { text: 'Hur vill du helst fira nyår i byn?', options: ['Med fyrverkerier', 'Med en lugn kväll', 'Med lekar och spel', 'Med sagor och sång'] }
]

export type Wyr = {
  index: number
  stage: 'placing' | 'reveal'
  /** Spelarens eget val (0–3) i den här frågan. */
  picks: Record<string, number>
  /** Spelarens gissning (0–3) om kompisens val. */
  guesses: Record<string, number>
  /** Varje spelares nissekompis att gissa om: unik och aldrig spelaren själv. */
  buddies: Record<string, string>
  /** Efter avslöjandet: spelare som har tryckt på nästa fråga. Spelet går vidare när alla är klara. */
  ready: string[]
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

export function startWyr(players: string[], index = 0): Wyr {
  return { index, stage: 'placing', picks: {}, guesses: {}, buddies: buddiesFor(players), ready: [] }
}

const valid = (n: number) => Number.isInteger(n) && n >= 0 && n <= 3

/** `required` är de spelare som spelet väntar på (anslutna och kvar). */
export function answer(wyr: Wyr, player: string, pick: number, guess: number, required: string[]): Wyr | undefined {
  if (wyr.stage !== 'placing' || !valid(pick) || !valid(guess) || !(player in wyr.buddies) || player in wyr.picks) return
  const picks = { ...wyr.picks, [player]: pick }
  const updated = { ...wyr, picks, guesses: { ...wyr.guesses, [player]: guess } }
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
  return wyr.index + 1 >= QUESTIONS.length ? 'klar' : startWyr(players, wyr.index + 1)
}
