import { randomInt } from 'node:crypto'
import { QUESTIONS, legacyQuestions } from './wyrQuestions.js'

// "Would you rather": första minispelet. Alla placerar sig själva hemligt och gissar var en slumpad, unik nissekompis
// placerar sig. När alla har svarat avslöjas var alla stod och vilka gissningar som träffade.
// Fem svarsrutor, en per Big Five-drag, alltid i samma ordning som TRAITS: svar nummer n ger ett poäng åt drag n.
export const TRAITS = ['Öppenhet', 'Plikttrogenhet', 'Extraversion', 'Vänlighet', 'Lugn'] as const
export type Options = [string, string, string, string, string]
export type Question = { id: string, text: string, options: Options }

export { QUESTIONS }

export function questionCount(wyr: Wyr) {
  return (wyr.questionIds ?? legacyQuestions).length
}

export function currentQuestion(wyr: Wyr) {
  const id = wyr.questionIds?.[wyr.index]
  return id ? QUESTIONS.find(q => q.id === id)! : legacyQuestions[wyr.index]
}

export type Wyr = {
  questionIds?: string[]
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

export function startWyr(players: string[], previous: string[] = [], draw: (limit: number) => number = randomInt): Wyr {
  const groups = new Set(QUESTIONS.map(q => q.id[0]))
  const ids = Array.from(groups, group => {
    const choices = QUESTIONS.filter(q => q.id[0] === group && !previous.includes(q.id))
    return choices[draw(choices.length)].id
  })
  for (let i = ids.length - 1; i > 0; i--) {
    const j = draw(i + 1);
    [ids[i], ids[j]] = [ids[j], ids[i]]
  }
  return startQuestion(players, ids, 0, {})
}

function startQuestion(players: string[], questionIds: Wyr['questionIds'], index: number, scores: Wyr['scores']): Wyr {
  return { questionIds, index, stage: 'placing', picks: {}, guesses: {}, buddies: buddiesFor(players), ready: [], scores }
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
  return wyr.index + 1 >= questionCount(wyr) ? 'klar' : startQuestion(players, wyr.questionIds, wyr.index + 1, wyr.scores)
}

/** En spelare kan både gissa rätt och bli rätt gissad. Gissa rätt ger 50, bli rätt gissad ger 10 (#578). */
export function rewards(wyr: Wyr): Record<string, number> {
  const amounts: Record<string, number> = {}
  if (wyr.stage === 'reveal') {
    for (const { guesser, buddy } of hits(wyr)) {
      amounts[guesser] = (amounts[guesser] ?? 0) + 50
      amounts[buddy] = (amounts[buddy] ?? 0) + 10
    }
  }
  return amounts
}
