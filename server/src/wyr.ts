import { randomInt } from 'node:crypto'
import { WYR_POINTS } from './timePoints.js'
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
  /** Varje spelares kompisar hittills i ordning, den nuvarande sist. Saknas i äldre sparade spel. */
  had?: Record<string, string[]>
  /** Efter avslöjandet: spelare som har tryckt på nästa fråga. Spelet går vidare när alla är klara. */
  ready: string[]
  /** Poäng per Big Five-drag (ordning enligt TRAITS), uppsummerade över alla frågor. Aldrig synliga för spelarna. */
  scores: Record<string, number[]>
}

// Ingen får sig själv och ingen får samma kompis som någon annan. `had` är varje spelares tidigare kompisar i
// ordning: i första hand får ingen samma som förra frågan, i andra hand den man haft minst antal gånger. Då får
// man alla andra en gång innan någon kommer igen. Slumpen avgör mellan lika bra val.
export function buddiesFor(players: string[], had: Record<string, string[]> = {}): Record<string, string> {
  const shuffled = [...players]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  // Väger tyngre än alla tidigare gånger tillsammans, och att få sig själv tyngre än allt annat.
  const costs = shuffled.map(player => shuffled.map(buddy => player === buddy ? 1e9
    : (had[player]?.at(-1) === buddy ? 1e4 : 0) + (had[player]?.filter(earlier => earlier === buddy).length ?? 0)))
  return Object.fromEntries(cheapest(costs).map((buddy, player) => [shuffled[player], shuffled[buddy]]))
}

// Ungerska algoritmen: ger varje rad en egen kolumn så att summan av kostnaderna blir så liten som möjligt.
function cheapest(costs: number[][]): number[] {
  const n = costs.length
  const rows = Array<number>(n + 1).fill(0), columns = Array<number>(n + 1).fill(0)
  const owner = Array<number>(n + 1).fill(0), way = Array<number>(n + 1).fill(0)
  for (let row = 1; row <= n; row++) {
    owner[0] = row
    let column = 0
    const slack = Array<number>(n + 1).fill(Infinity), used = Array<boolean>(n + 1).fill(false)
    do {
      used[column] = true
      let delta = Infinity, following = 0
      for (let j = 1; j <= n; j++) {
        if (used[j]) continue
        const reduced = costs[owner[column] - 1][j - 1] - rows[owner[column]] - columns[j]
        if (reduced < slack[j]) { slack[j] = reduced; way[j] = column }
        if (slack[j] < delta) { delta = slack[j]; following = j }
      }
      for (let j = 0; j <= n; j++) {
        if (used[j]) { rows[owner[j]] += delta; columns[j] -= delta } else slack[j] -= delta
      }
      column = following
    } while (owner[column])
    do { owner[column] = owner[way[column]]; column = way[column] } while (column)
  }
  const result = Array<number>(n)
  for (let j = 1; j <= n; j++) result[owner[j] - 1] = j - 1
  return result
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

function startQuestion(players: string[], questionIds: Wyr['questionIds'], index: number, scores: Wyr['scores'], had: NonNullable<Wyr['had']> = {}): Wyr {
  const buddies = buddiesFor(players, had)
  const history = { ...had, ...Object.fromEntries(players.map(p => [p, [...had[p] ?? [], buddies[p]]])) }
  return { questionIds, index, stage: 'placing', picks: {}, guesses: {}, buddies, had: history, ready: [], scores }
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
  if (wyr.index + 1 >= questionCount(wyr)) return 'klar'
  const had = wyr.had ?? Object.fromEntries(Object.entries(wyr.buddies).map(([player, buddy]) => [player, [buddy]]))
  return startQuestion(players, wyr.questionIds, wyr.index + 1, wyr.scores, had)
}

/** Svara ger lite, gissa rätt mest, och bli rätt gissad något (#1241). Åtta frågor ger högst 80. */
export function rewards(wyr: Wyr): Record<string, number> {
  const amounts: Record<string, number> = {}
  if (wyr.stage === 'reveal') {
    for (const player in wyr.picks) amounts[player] = WYR_POINTS.answer
    for (const { guesser, buddy } of hits(wyr)) {
      amounts[guesser] = (amounts[guesser] ?? 0) + WYR_POINTS.hit
      amounts[buddy] = (amounts[buddy] ?? 0) + WYR_POINTS.guessed
    }
  }
  return amounts
}
