import { describe, expect, it } from 'vitest'
import { DRAWING_WORDS } from './drawingWords.js'
import { ALIKE, SIMILAR, alike } from './drawingAlike.js'
import { cardId, skipTurn, readyTurn, tickTurn, startTurn, READING_TIME } from './drawing.js'
import { EASY, category } from './drawingKinds.js'

// Testgräns: förväxlingsbara motiv. Ägaren 2026-12-27: ett felsvar får aldrig kunna vara "helt rätt".
describe('förväxlingsbara motiv', () => {
  it('varje ord i grupperna finns i ordlistan', () => {
    expect(ALIKE.flat().filter(word => !DRAWING_WORDS.includes(word))).toEqual([])
  })

  it('ägarens exempel räknas som förväxlingsbara, i båda riktningar', () => {
    for (const [a, b] of [['Tomte', 'Nisse'], ['Gran', 'Julgran'], ['Kopp', 'Glöggmugg'], ['Hus', 'Iglo'], ['Dörr', 'Julkrans'], ['Gris', 'Marsipangris']]) {
      expect(alike(a!, b!) && alike(b!, a!), `${a}/${b}`).toBe(true)
    }
    expect(alike('Katt', 'Hund')).toBe(false)
  })

  it('en hand har aldrig två kort ur samma grupp, inte heller ett som liknar det rätta', () => {
    const word = new Map(DRAWING_WORDS.map(w => [cardId(w), w]))
    for (const right of DRAWING_WORDS) {
      const used = DRAWING_WORDS.filter(w => w !== right)
      const hand = startTurn('a', used, limit => Math.floor(Math.random() * limit), ['b'])!.cards.b!.map(id => word.get(id)!)
      expect(hand).toHaveLength(50)
      expect(hand.flatMap((a, i) => hand.slice(i + 1).filter(b => alike(a, b)).map(b => `${a}/${b}`))).toEqual([])
    }
  })
})

// Ägaren 2026-12-27: samma bilder för de vuxna och för barnen (50 och 25 sedan 2026-12-30, #1290), så olika som möjligt och lätta motiv för barnen.
describe('alternativen', () => {
  const byId = new Map(DRAWING_WORDS.map(w => [cardId(w), w]))
  const draw = (limit: number) => Math.floor(Math.random() * limit)
  const deal = (drawer = 'a') => startTurn(drawer, [], draw, ['b', 'c', 'kid1', 'kid2'], ['kid1', 'kid2', 'litenritare'])!
  const words = (ids: string[]) => ids.map(id => byId.get(id)!)

  it('vuxna ser samma 50 och barn samma 25, ur de vuxnas, med det rätta i båda', () => {
    const turn = deal()
    expect(turn.cards.b).toEqual(turn.cards.c)
    expect(turn.cards.kid1).toEqual(turn.cards.kid2)
    expect(turn.cards.b).toHaveLength(50)
    expect(turn.cards.kid1).toHaveLength(25)
    expect(turn.cards.kid1!.filter(id => !turn.cards.b!.includes(id))).toEqual([])
    expect(turn.cards.kid1).toContain(cardId(turn.word))
  })

  it('alternativen sprids över kategorierna', () => {
    for (let i = 0; i < 200; i++) {
      const turn = deal()
      for (const hand of [turn.cards.b!, turn.cards.kid1!]) {
        expect(new Set(words(hand).map(category)).size).toBeGreaterThanOrEqual(8)
      }
    }
  })

  it('barnens alternativ är lätta motiv, utom möjligen det rätta', () => {
    for (let i = 0; i < 200; i++) {
      const turn = deal()
      expect(words(turn.cards.kid1!).filter(w => w !== turn.word && !EASY.includes(w))).toEqual([])
    }
  })

  it('ett barn som ritar får ett lätt ord, också efter Byt ord', () => {
    for (let i = 0; i < 100; i++) {
      const turn = deal('litenritare')
      expect(EASY).toContain(turn.word)
      const drawing = tickTurn(readyTurn(turn, 'litenritare', 0)!, READING_TIME)
      expect(EASY).toContain(skipTurn(drawing, 'litenritare', 1, [turn.word], READING_TIME, draw)!.word)
    }
  })

  it('listan med lätta motiv har ungefär 80 ord ur ordlistan, utan dubbletter', () => {
    expect(EASY.filter(w => !DRAWING_WORDS.includes(w))).toEqual([])
    expect(new Set(EASY).size).toBe(EASY.length)
    expect(EASY.length).toBeGreaterThanOrEqual(75)
    expect(EASY.length).toBeLessThanOrEqual(90)
  })
})

// Ägaren 2026-12-28: bara en bild får kunna vara rätt. Paren är hittade när bilderna granskades för 40 alternativ.
describe('förväxlingsbara bilder', () => {
  it.each([
    ['Lucia', 'Ängel'], ['Lucia', 'Stjärngosse'], ['Luciatåg', 'Stjärngosse'], ['Pepparkaka', 'Köttbulle'], ['Spik', 'Skruv'],
    ['Sudd', 'Tvål'], ['Kakform', 'Julgransstjärna'], ['Kakform', 'Adventsstjärna']
  ])('%s och %s ligger aldrig på samma hand', (a, b) => { expect(alike(a, b)).toBe(true) })
})

// Ägaren 2026-12-30 (#1291): vuxnas alternativ har med ord som liknar det rätta i form och färg.
describe('lika ord', () => {
  const byId = new Map(DRAWING_WORDS.map(w => [cardId(w), w]))
  const draw = (limit: number) => Math.floor(Math.random() * limit)
  const hand = (right: string, player: string) => startTurn('a', DRAWING_WORDS.filter(w => w !== right), draw, ['b', 'kid'], ['kid'])!.cards[player]!.map(id => byId.get(id)!)

  it.each(SIMILAR)('%s och %s är olika ord i listan som går att skilja åt', (a, b) => {
    expect(DRAWING_WORDS).toContain(a)
    expect(DRAWING_WORDS).toContain(b)
    expect(alike(a, b)).toBe(false)
  })

  it.each(SIMILAR)('en vuxen ser %s tillsammans med %s, vilket av dem som än är rätt', (a, b) => {
    expect(hand(a, 'b')).toEqual(expect.arrayContaining([a, b]))
    expect(hand(b, 'b')).toEqual(expect.arrayContaining([a, b]))
  })

  it('handen är fortfarande 50 kort utan förväxlingsbara, och barnens är bara lätta motiv', () => {
    for (const [a] of SIMILAR) {
      const grown = hand(a, 'b')
      expect(new Set(grown).size).toBe(50)
      expect(grown.flatMap((x, i) => grown.slice(i + 1).filter(y => alike(x, y)))).toEqual([])
      expect(hand(a, 'kid').filter(w => w !== a && !EASY.includes(w))).toEqual([])
    }
  })

  it('en mugg kan aldrig förväxlas med en kopp, och gummistöveln inte med en stövel', () => {
    expect(alike('Mugg', 'Kopp') && alike('Mugg', 'Glöggmugg') && alike('Gummistövel', 'Stövlar')).toBe(true)
  })
})
