import { describe, expect, it } from 'vitest'
import { acceptPhoto, finishReaction, fetchPhotos, reactionStage, startReaction, newVault, MAX_PHOTO_LENGTH } from './reaction.js'

// Reaktionsfoto (#529): servern tar emot ett valt foto per spelare under frasen. Fotona ligger i ett eget minne
// (en Vault) utanför Game. Reglerna står i docs/specs/minispel/reaktionsfoto.md.
const players = ['a', 'b', 'c']
const NOW = 1000
const PHOTO = 'data:image/jpeg;base64,/9j/4AAQSkZJRg=='
const COUNTDOWN_END = NOW + 10000
const WINDOW_END = COUNTDOWN_END + 40000

describe('faser', () => {
  it('räknar ner först, sedan har alla 40 sekunder på sig att skicka foto', () => {
    const reaction = startReaction(players, 'jatteglad-1', NOW)
    expect(reactionStage(reaction, NOW)).toBe('countdown')
    expect(reactionStage(reaction, COUNTDOWN_END)).toBe('photos')
    expect(reactionStage(reaction, WINDOW_END - 1)).toBe('photos')
    expect(reactionStage(reaction, WINDOW_END)).toBe('showing')
  })
})

describe('foto', () => {
  it('tar emot ett foto under fönstret men inte under nedräkningen eller efter tiden', () => {
    const vault = newVault()
    const reaction = startReaction(players, 'jatteglad-1', NOW)
    expect(acceptPhoto(reaction, vault, 'a', PHOTO, NOW + 5000)).toBeUndefined()
    const after = acceptPhoto(reaction, vault, 'a', PHOTO, COUNTDOWN_END)
    expect(after?.submitted).toEqual(['a'])
    expect(acceptPhoto(after!, vault, 'b', PHOTO, WINDOW_END)).toBeUndefined()
  })

  it('tar bara emot ett foto per spelare, och bara från någon i frasen', () => {
    const vault = newVault()
    const first = acceptPhoto(startReaction(players, 'x', NOW), vault, 'a', PHOTO, COUNTDOWN_END)!
    expect(acceptPhoto(first, vault, 'a', PHOTO, COUNTDOWN_END + 1)).toBeUndefined()
    expect(acceptPhoto(first, vault, 'okänd', PHOTO, COUNTDOWN_END + 1)).toBeUndefined()
  })

  it('avvisar fel filtyp, för stora filer och text som inte är ett foto', () => {
    const reaction = startReaction(players, 'x', NOW)
    const at = COUNTDOWN_END
    expect(acceptPhoto(reaction, newVault(), 'a', 'data:text/html;base64,PGgxPg==', at)).toBeUndefined()
    expect(acceptPhoto(reaction, newVault(), 'a', 'inte en bild', at)).toBeUndefined()
    const huge = `data:image/jpeg;base64,${'A'.repeat(MAX_PHOTO_LENGTH)}`
    expect(acceptPhoto(reaction, newVault(), 'a', huge, at)).toBeUndefined()
  })

  it('finns i minnet medan frasen pågår, och TV:n kan hämta det, men inte någon annan', () => {
    const vault = newVault()
    let reaction = startReaction(players, 'x', NOW)
    reaction = acceptPhoto(reaction, vault, 'a', PHOTO, COUNTDOWN_END)!
    expect(fetchPhotos(reaction, vault, { tv: true }, COUNTDOWN_END)).toEqual([{ player: 'a', photo: PHOTO }])
    expect(fetchPhotos(reaction, vault, { tv: false }, COUNTDOWN_END)).toEqual([])
    expect(fetchPhotos(reaction, vault, { tv: true }, COUNTDOWN_END - 1)).toEqual([])
  })

  it('finns inte kvar när frasen är klar, och Game-tillståndet innehåller aldrig fotot', () => {
    const vault = newVault()
    let reaction = startReaction(players, 'x', NOW)
    reaction = acceptPhoto(reaction, vault, 'a', PHOTO, COUNTDOWN_END)!
    expect(JSON.stringify(reaction)).not.toContain('base64')
    reaction = finishReaction(reaction, vault)
    expect(fetchPhotos(reaction, vault, { tv: true }, WINDOW_END + 5000)).toEqual([])
    expect(vault.size).toBe(0)
    expect(reactionStage(reaction, WINDOW_END + 5000)).toBe('done')
  })
})

// Röstning och tre fraser (#530).
import { REACTION_OF, PHRASES } from './reactionPhrases.js'
import { drawPhrases, placements, voteOrder } from './reaction.js'

describe('tre fraser', () => {
  it('har olika väntade reaktioner i samma spel', () => {
    for (let seed = 0; seed < 20; seed++) {
      let calls = seed
      const phrases = drawPhrases(size => (calls++ * 7 + seed) % size)
      expect(phrases).toHaveLength(3)
      expect(new Set(phrases.map(phrase => REACTION_OF[PHRASES.indexOf(phrase)])).size).toBe(3)
    }
  })
})

describe('röstlistan', () => {
  it('innehåller alla med foto utom röstaren själv, i blandad ordning', () => {
    const candidates = ['a', 'b', 'c', 'd']
    const orders = new Set<string>()
    for (let i = 0; i < 60; i++) {
      const order = voteOrder(candidates, 'a')
      expect([...order].sort()).toEqual(['b', 'c', 'd'])
      orders.add(order.join(','))
    }
    expect(orders.size).toBeGreaterThan(1)
  })
})

describe('placeringar', () => {
  it('flest röster efter tre fraser ger första plats, och potten delas efter placering', () => {
    expect(placements(['a', 'b', 'c'], { a: 4, b: 3, c: 2 })).toEqual([
      { player: 'a', votes: 4, place: 1, amount: 75 },
      { player: 'b', votes: 3, place: 2, amount: 45 },
      { player: 'c', votes: 2, place: 3, amount: 30 }
    ])
  })

  it('lika röster delar sina platser lika, och det som blir över går till den första av dem', () => {
    expect(placements(['a', 'b', 'c'], { a: 1, b: 1 })).toEqual([
      { player: 'a', votes: 1, place: 1, amount: 60 },
      { player: 'b', votes: 1, place: 1, amount: 60 },
      { player: 'c', votes: 0, place: 3, amount: 30 }
    ])
  })
})
