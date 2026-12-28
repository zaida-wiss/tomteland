import { randomInt } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { ADULT_SENTENCES, CHILD_WORDS, LETTERS_TIME, currentWord, drawSentences, play, ranking, over, startLetters, view, type Letters } from './letters.js'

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
  return currentWord(game, player)!
}

function placedOf(game: Letters, player: string) {
  return (view(game, player, start) as { placed: (number | null)[] }).placed
}

// Drag som lägger rätt bokstav i varje ruta. `from` är bokstavens plats i raden överst, `to` är rutan.
function solvingMoves(tiles: string[], word: string, placed: (number | null)[] = [], count = word.length) {
  const used = new Set<number>()
  const moves: { from: number, to: number }[] = []
  for (let slot = 0; slot < count; slot++) {
    const now = placed[slot]
    const from = now != null && tiles[now] === word[slot] ? now : tiles.findIndex((letter, i) => letter === word[slot] && !used.has(i) && !placed.some((tile, at) => tile === i && at < slot))
    used.add(from)
    if (from !== now) moves.push({ from, to: slot })
  }
  return moves
}

// Alla rutor fylls i radens ordning. Det ger aldrig ordet, eftersom bokstäverna aldrig ligger rätt från början.
const wrongMoves = (tiles: string[]) => tiles.map((_, i) => ({ from: i, to: i }))

function solveCurrent(game: Letters, player: string, now: number) {
  let next = game
  for (const move of solvingMoves(tilesOf(next, player), targetOf(next, player), placedOf(next, player))) {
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
    const tiles = tilesOf(game, 'a')
    const after = playMoves(game, 'a', wrongMoves(tiles), start)
    expect(view(after, 'a', start)).toMatchObject({ solved: [], placed: tiles.map((_, i) => i) })
    // Bokstäverna i raden överst ligger still, det är rutorna som fylls.
    expect(tilesOf(after, 'a')).toEqual(tiles)
  })

  // #794: en ny bokstav på en upptagen ruta skickar den gamla tillbaka till sin plats i raden.
  it('en ny bokstav på en upptagen ruta skickar den gamla tillbaka, och ingen försvinner eller dubbleras', () => {
    let game = playMoves(fresh(), 'a', [{ from: 0, to: 1 }], start)
    expect(placedOf(game, 'a')).toEqual([null, 0, null])
    game = playMoves(game, 'a', [{ from: 2, to: 1 }], start)
    expect(placedOf(game, 'a')).toEqual([null, 2, null])
    expect(tilesOf(game, 'a')).toEqual(tilesOf(fresh(), 'a'))
  })

  it('en bokstav kan flyttas mellan rutor, och tillbaka till raden', () => {
    let game = playMoves(fresh(), 'a', [{ from: 0, to: 0 }, { from: 0, to: 2 }], start)
    expect(placedOf(game, 'a')).toEqual([null, null, 0])
    game = play(game, { type: 'move', player: 'a', from: 0, to: null }, start)!
    expect(placedOf(game, 'a')).toEqual([null, null, null])
  })

  it('ett drag som inte ändrar något, eller utanför ordet, räknas inte', () => {
    const game = playMoves(fresh(), 'a', [{ from: 0, to: 0 }], start)
    for (const move of [{ from: 0, to: 0 }, { from: 1, to: null }, { from: 3, to: 0 }, { from: 0, to: 3 }, { from: -1, to: 0 }])
      expect(play(game, { type: 'move', player: 'a', ...move }, start)).toBeUndefined()
  })

  it('inget räknas efter att tiden är ute', () => {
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

// Barnord (#549): fyra av varje längd från två till fem bokstäver, kortast först. Alla barn får samma ord i samma ordning.
const childTable = CHILD_WORDS as Record<number, string[]>
const childPool = Object.values(childTable).flat()
const lengthsOf = (list: string[]) => list.reduce<Record<number, number>>((count, word) => ({ ...count, [word.length]: (count[word.length] ?? 0) + 1 }), {})

describe('Bokstavsgröten: barnord', () => {
  it('ett barn får fyra ord av varje längd från två till fem bokstäver, kortast först', () => {
    let game = startLetters(['a', 'b'], start, zero, words, ['a'])
    const got: string[] = []
    for (let n = 0; n < 16; n++) {
      got.push(currentWord(game, 'a')!)
      game = solveCurrent(game, 'a', start)
    }
    expect(lengthsOf(got)).toEqual({ 2: 4, 3: 4, 4: 4, 5: 4 })
    expect(got.map(word => word.length)).toEqual([...got.map(word => word.length)].sort((x, y) => x - y))
    for (const word of got) expect(childPool).toContain(word)
  })

  it('barn och vuxna får olika listor, och ett barn får aldrig ett vuxenord', () => {
    const game = startLetters(['a', 'b'], start, zero, words, ['a'])
    expect(currentWord(game, 'a')!.length).toBeLessThanOrEqual(5)
    expect(words).toContain(currentWord(game, 'b'))
  })

  it('alla barn får samma ord i samma ordning', () => {
    let game = startLetters(['a', 'b', 'c'], start, randomInt, words, ['a', 'c'])
    const solved = (player: string) => (view(game, player, start) as { solved: string[] }).solved
    for (let n = 0; n < 16; n++) {
      game = solveCurrent(game, 'a', start)
      game = solveCurrent(game, 'c', start)
    }
    expect(solved('c')).toEqual(solved('a'))
    expect(solved('a')).toHaveLength(16)
  })
})

// Vuxnas korta mening (#548): efter vart femte långa ord kommer en mening. Ord i meningen är egna delar.
const SENTENCE = 'Tomten äter gröt'
const SENTENCE_PARTS = ['tomten', 'äter', 'gröt']
const sixWords = ['abcd', 'efghi', 'jklmno', 'pqrstu', 'vwxyzå', 'bcdefgh']

// Drag som lägger de första `count` orden rätt.
function solveParts(game: Letters, player: string, parts: string[], count = parts.length) {
  return solvingMoves(tilesOf(game, player), parts.join(''), placedOf(game, player), parts.slice(0, count).join('').length)
}

function playMoves(game: Letters, player: string, moves: { from: number, to: number }[], now: number) {
  let next = game
  for (const move of moves) next = play(next, { type: 'move', player, ...move }, now)!
  return next
}

const sentenceGame = (sentences = [SENTENCE, 'Vi klär granen']) => startLetters(players, start, zero, sixWords, [], sentences)

describe('Bokstavsgröten: vuxnas korta mening', () => {
  it('efter vart femte långa ord kommer en mening, och sedan fortsätter orden', () => {
    let game = sentenceGame()
    for (let n = 0; n < 5; n++) game = solveCurrent(game, 'a', start)
    expect(currentWord(game, 'a')).toBe(SENTENCE)
    game = playMoves(game, 'a', solveParts(game, 'a', SENTENCE_PARTS), start)
    expect(view(game, 'a', start)).toMatchObject({ solved: expect.arrayContaining([SENTENCE]) })
    expect(currentWord(game, 'a')).toBe(sixWords[5])
  })

  it('meningen räknas som ett löst ord, och först när alla ord i den är rätt', () => {
    let game = sentenceGame()
    for (let n = 0; n < 5; n++) game = solveCurrent(game, 'a', start)
    const before = (view(game, 'a', start) as { solved: string[] }).solved.length
    game = playMoves(game, 'a', solveParts(game, 'a', SENTENCE_PARTS, 2), start)
    expect(currentWord(game, 'a')).toBe(SENTENCE)
    expect((view(game, 'a', start) as { solved: string[] }).solved).toHaveLength(before)
    game = playMoves(game, 'a', solveParts(game, 'a', SENTENCE_PARTS), start)
    expect((view(game, 'a', start) as { solved: string[] }).solved).toHaveLength(before + 1)
  })

  it('ett drag får inte flytta en bokstav över gränsen mellan två ord', () => {
    let game = sentenceGame()
    for (let n = 0; n < 5; n++) game = solveCurrent(game, 'a', start)
    expect(play(game, { type: 'move', player: 'a', from: 0, to: 6 }, start)).toBeUndefined()
    expect(play(game, { type: 'move', player: 'a', from: 6, to: 0 }, start)).toBeUndefined()
    expect(play(game, { type: 'move', player: 'a', from: 0, to: 5 }, start)).toBeDefined()
  })

  it('bokstäverna i varje ord är blandade var för sig, och inget ord ligger rätt från början', () => {
    let game = sentenceGame()
    for (let n = 0; n < 5; n++) game = solveCurrent(game, 'a', start)
    const view1 = view(game, 'a', start) as { tiles: string[], groups: number[] }
    expect(view1.groups).toEqual([6, 4, 4])
    expect(view1.tiles.slice().sort()).toEqual([...SENTENCE_PARTS.join('')].sort())
    let offset = 0
    SENTENCE_PARTS.forEach(part => {
      expect(view1.tiles.slice(offset, offset + part.length).join('')).not.toBe(part)
      offset += part.length
    })
  })

  it('TV:n och de andra spelarna ser aldrig meningen eller dess ord', () => {
    let game = sentenceGame()
    for (let n = 0; n < 5; n++) game = solveCurrent(game, 'a', start)
    expect(JSON.stringify(view(game, undefined, start))).not.toContain('gröt')
    expect(JSON.stringify(view(game, 'b', start))).not.toContain('gröt')
  })

  it('ordgränserna syns bara när meningen är aktuell, och ett långt ord är en enda del', () => {
    const game = sentenceGame()
    expect((view(game, 'a', start) as { groups: number[] }).groups).toEqual([4])
  })
})

describe('Bokstavsgröten: meningar dras utan återläggning', () => {
  it('tio meningar av tjugo, utan dubbletter', () => {
    const drawn = drawSentences(10, zero)
    expect(drawn).toHaveLength(10)
    expect(new Set(drawn).size).toBe(10)
    for (const sentence of drawn) expect(ADULT_SENTENCES).toContain(sentence)
  })

  it('cyklar om listan när fler behövs', () => {
    const drawn = drawSentences(25, zero)
    expect(drawn).toHaveLength(25)
    expect(new Set(drawn).size).toBe(20)
  })

  it('det finns tjugo godkända meningar', () => {
    expect(ADULT_SENTENCES).toHaveLength(20)
  })
})

// Gul ram (#793): efter en minut utan en enda bokstav på rätt plats markeras rutan när rätt bokstav läggs i den.
const hintOf = (game: Letters) => (view(game, 'a', start) as { hint?: number }).hint
const right = (game: Letters, slot: number) => solvingMoves(tilesOf(game, 'a'), targetOf(game, 'a'), placedOf(game, 'a'))[slot]

describe('Bokstavsgröten: gul ram när man fastnar', () => {
  const long = () => startLetters(players, start, zero, ['abcdef'])

  it('en rätt bokstav efter en minut markerar rutan, inte före', () => {
    const move = right(long(), 0)
    expect(hintOf(play(long(), { type: 'move', player: 'a', ...move }, start + 59999)!)).toBeUndefined()
    expect(hintOf(play(long(), { type: 'move', player: 'a', ...move }, start + 60000)!)).toBe(move.to)
  })

  it('en bokstav på fel plats ger ingen ram och nollställer inte tiden', () => {
    const tiles = tilesOf(long(), 'a')
    const word = targetOf(long(), 'a')
    const slot = [...word].findIndex(letter => letter !== tiles[0])
    let game = play(long(), { type: 'move', player: 'a', from: 0, to: slot }, start + 60000)!
    expect(hintOf(game)).toBeUndefined()
    game = play(game, { type: 'move', player: 'a', from: 0, to: null }, start + 60000)!
    const move = right(game, 0)
    expect(hintOf(play(game, { type: 'move', player: 'a', ...move }, start + 60000)!)).toBe(move.to)
  })

  it('ramen kommer bara en gång, en rätt bokstav nollställer tiden, och nästa minut ger den igen', () => {
    const first = right(long(), 0)
    let game = play(long(), { type: 'move', player: 'a', ...first }, start + 60000)!
    const second = right(game, 0)
    game = play(game, { type: 'move', player: 'a', ...second }, start + 119999)!
    expect(hintOf(game)).toBe(first.to)
    const third = right(game, 0)
    game = play(game, { type: 'move', player: 'a', ...third }, start + 179999)!
    expect(hintOf(game)).toBe(third.to)
  })

  it('ramen försvinner när bokstaven lämnar rutan och vid ett nytt ord', () => {
    const move = right(long(), 0)
    const hinted = play(long(), { type: 'move', player: 'a', ...move }, start + 60000)!
    expect(hintOf(play(hinted, { type: 'move', player: 'a', from: move.from, to: null }, start + 60001)!)).toBeUndefined()
    expect(hintOf(solveCurrent(hinted, 'a', start + 60001))).toBeUndefined()
  })

  it('minuten räknas från att ordet började', () => {
    const skipped = play(startLetters(players, start, zero, ['abcdef', 'ghijkl']), { type: 'skip', player: 'a' }, start + 50000)!
    const move = right(skipped, 0)
    expect(hintOf(play(skipped, { type: 'move', player: 'a', ...move }, start + 100000)!)).toBeUndefined()
    expect(hintOf(play(skipped, { type: 'move', player: 'a', ...move }, start + 110000)!)).toBe(move.to)
  })
})
