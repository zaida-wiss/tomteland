import { describe, expect, it } from 'vitest'
import { LETTERS_TIME, play, ranking, over, startLetters, view, type Letters } from './letters.js'

// Testgräns: play(), view(), ranking() och over() i Bokstavsgröten. Ordlistan injiceras så att testerna är små.
// Ordet är serverns hemlighet: testerna läser det ur spelet bara för att bygga rätt flyttar.
const words = ['abc', 'cab', 'bad', 'dab', 'bca']
const zero = () => 0
const players = ['a', 'b']
const start = 1000

function tilesOf(game: Letters, player: string) {
  return (view(game, player, start) as { tiles: string[] }).tiles
}

function targetOf(game: Letters, player: string) {
  return game.words[game.players[player].queue[0]]
}

// Flyttar som gör tiles till word, ett steg i taget.
function solvingMoves(tiles: string[], word: string) {
  const moves: { from: number, to: number }[] = []
  const work = [...tiles]
  for (let i = 0; i < word.length; i++) {
    const j = work.indexOf(word[i], i)
    if (j !== i) {
      work.splice(j, 1)
      work.splice(i, 0, word[i])
      moves.push({ from: j, to: i })
    }
  }
  return moves
}

// Ett flytt som inte ger ordet.
function wrongMove(tiles: string[], word: string) {
  for (let from = 0; from < tiles.length; from++) {
    for (let to = 0; to < tiles.length; to++) {
      if (from === to) continue
      const next = [...tiles]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      if (next.join('') !== word) return { from, to, result: next.join('') }
    }
  }
  throw new Error('ingen fel flytt')
}

function solveCurrent(game: Letters, player: string, now: number) {
  let next = game
  for (const move of solvingMoves(tilesOf(next, player), targetOf(next, player))) {
    next = play(next, { type: 'move', player, ...move }, now)!
  }
  return next
}

const fresh = () => startLetters(players, start, zero, words)

describe('Bokstavsgröten: start', () => {
  it('ger varje spelare blandade bokstäver som aldrig ligger rätt från början', () => {
    const game = fresh()
    for (const player of players) {
      const word = targetOf(game, player)
      const tiles = tilesOf(game, player)
      expect(tiles.slice().sort()).toEqual([...word].sort())
      expect(tiles.join('')).not.toBe(word)
    }
  })

  it('alla får samma ord i stegvis ordning, kortast först, och inget fast antal', () => {
    const mixed = ['abcd', 'ab', 'abc', 'cab', 'bad']
    const game = startLetters(players, start, zero, mixed)
    expect([...game.words].sort()).toEqual([...mixed].sort())
    const lengths = game.words.map(word => word.length)
    expect(lengths).toEqual([...lengths].sort((a, b) => a - b))
  })

  it('en spelare kan lösa fler ord än fem inom tiden', () => {
    const many = ['ab', 'abc', 'cab', 'bad', 'dab', 'bacd', 'abcd', 'dcba']
    let game = startLetters(players, start, zero, many)
    for (let n = 0; n < many.length; n++) game = solveCurrent(game, 'a', start)
    expect((view(game, 'a', start) as { solved: string[] }).solved).toHaveLength(many.length)
    expect(over(game, start, players)).toBe(false)
  })
})

describe('Bokstavsgröten: play', () => {
  it('rätt ordning på bokstäverna ger ett löst ord och nästa ord kommer', () => {
    const word = targetOf(fresh(), 'a')
    const game = solveCurrent(fresh(), 'a', start)
    expect(view(game, 'a', start)).toMatchObject({ solved: [word] })
    expect(targetOf(game, 'a')).not.toBe(word)
  })

  it('fel ordning gör inte ett ord löst', () => {
    const game = fresh()
    const wrong = wrongMove(tilesOf(game, 'a'), targetOf(game, 'a'))
    const after = play(game, { type: 'move', player: 'a', from: wrong.from, to: wrong.to }, start)!
    expect(view(after, 'a', start)).toMatchObject({ solved: [] })
    expect(tilesOf(after, 'a').join('')).toBe(wrong.result)
  })

  it('inget räknas efter tre minuter', () => {
    const game = fresh()
    const [move] = solvingMoves(tilesOf(game, 'a'), targetOf(game, 'a'))
    expect(play(game, { type: 'move', player: 'a', ...move }, start + LETTERS_TIME)).toBeUndefined()
    expect(play(game, { type: 'move', player: 'a', ...move }, start + LETTERS_TIME - 1)).toBeDefined()
  })

  it('att hoppa över ett ord lägger det sist i kön', () => {
    const first = targetOf(fresh(), 'a')
    let game = play(fresh(), { type: 'skip', player: 'a' }, start)!
    expect(targetOf(game, 'a')).not.toBe(first)
    game = solveCurrent(game, 'a', start)
    game = solveCurrent(game, 'a', start)
    game = solveCurrent(game, 'a', start)
    game = solveCurrent(game, 'a', start)
    game = solveCurrent(game, 'a', start)
    expect(view(game, 'a', start)).toMatchObject({ solved: expect.arrayContaining([first]) })
    expect((view(game, 'a', start) as { solved: string[] }).solved.at(-1)).toBe(first)
  })
})

describe('Bokstavsgröten: resultat och slut', () => {
  it('flest lösta ord vinner, och vid lika den som blev klar först', () => {
    let game = fresh()
    for (let n = 0; n < words.length; n++) {
      game = solveCurrent(game, 'a', start + 1000)
      game = solveCurrent(game, 'b', start + 2000)
    }
    expect(ranking(game).map(r => r.player)).toEqual(['a', 'b'])
  })

  it('är slut när tiden är ute eller när alla aktiva är klara', () => {
    const game = fresh()
    expect(over(game, start, players)).toBe(false)
    expect(over(game, start + LETTERS_TIME, players)).toBe(true)
  })

  it('TV:n ser bara antal lösta ord och klockan, aldrig bokstäver eller ord', () => {
    const tv = JSON.stringify(view(fresh(), undefined, start))
    for (const word of words) expect(tv).not.toContain(word)
    expect(tv).not.toContain('tiles')
  })
})
