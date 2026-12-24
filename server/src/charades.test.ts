import { expect, it } from 'vitest'
import { charadeManuscript, charadePrompts, childPrompts, startCharade, type RoundContext } from './charades.js'
import { newGame, type Game } from './engine.js'

const online = ['a', 'b', 'c', 'd', 'e', 'f']
const tones = ['family', 'traditional', 'playful'] as const

// En runda i en given fas. Den föregående rundan ligger i `minigame.played`, precis som i spelet.
function roundAt(players: string[], tone: (typeof tones)[number], rounds: number, child: string[] = []) {
  const context: RoundContext = { now: 1000, online: players, child }
  let game = { ...newGame(), players, phase: 'round-2', mystery: { tone } } as unknown as Game
  const prompts: string[] = []
  for (let turn = 0; turn < rounds; turn++) {
    const round = startCharade(game, context)!
    prompts.push(round.prompt)
    game = { ...game, minigame: round }
  }
  return { prompts, game }
}

it('har minst 30 unika fraser för varje jargong', () => {
  for (const tone of tones) {
    const phrases = charadePrompts[tone]
    expect(phrases.length).toBeGreaterThanOrEqual(30)
    expect(new Set(phrases).size).toBe(phrases.length)
  }
})

it('har minst 30 unika barnfraser', () => {
  expect(childPrompts.length).toBeGreaterThanOrEqual(30)
  expect(new Set(childPrompts).size).toBe(childPrompts.length)
})

it('har inga tomma fraser', () => {
  for (const phrase of [...Object.values(charadePrompts).flat(), ...childPrompts]) {
    expect(phrase.trim().length).toBeGreaterThan(0)
  }
})

// Med tre spelare visar a, b, c i tur och ordning: runda t visas av spelare t % 3.
it('ger ett barn bara barnfraser och en vuxen bara fraser för spelets jargong', () => {
  for (const tone of tones) {
    const { prompts } = roundAt(['a', 'b', 'c'], tone, 9, ['b'])
    prompts.forEach((prompt, turn) => {
      const expected = turn % 3 === 1 ? childPrompts : charadePrompts[tone]
      expect(expected).toContain(prompt)
    })
  }
})

it('ger sex charader i samma spel sex olika fraser', () => {
  for (const tone of tones) {
    const { prompts } = roundAt(online, tone, 6)
    expect(new Set(prompts).size).toBe(6)
  }
})

it('upprepar ingen fras i ett spel så länge det finns oanvända kvar', () => {
  for (const tone of tones) {
    const { prompts } = roundAt(['a', 'b', 'c'], tone, 30)
    expect(new Set(prompts).size).toBe(30)
  }
})

it('ger ett barn barnfraser även när jargongens fraser är oanvända', () => {
  const { prompts } = roundAt(['a', 'b'], 'family', 6, ['a', 'b'])
  expect(new Set(prompts).size).toBe(6)
  expect(prompts.every(prompt => childPrompts.includes(prompt))).toBe(true)
})

it('har ett manus för varje fras, både jargong och barn', () => {
  const manuscript = charadeManuscript()
  const uploads = Object.entries(manuscript).filter(([id]) => id.startsWith('charad-uppdrag-'))
  const phrases = new Set([...Object.values(charadePrompts).flat(), ...childPrompts])
  expect(uploads).toHaveLength(phrases.size)
  expect(new Set(uploads.map(([, text]) => text))).toEqual(phrases)
})
