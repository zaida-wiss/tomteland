import { describe, expect, it } from 'vitest'
import { resultText, nisseName, complete, winnerText, tiebreakText } from './gissningstext'

describe('gissning', () => {
  it('beskriver ett offentligt resultat med nissens namn och antal rätt', () => {
    expect(resultText({ seat: 2, correct: 1 }, ['Kalle', 'Lisa'])).toBe('Lisa gissade fel: 1 av 4 rätt')
    expect(resultText({ seat: 1, correct: 0 }, ['Kalle', 'Lisa'])).toBe('Kalle gissade fel: 0 av 4 rätt')
  })

  it('faller tillbaka på platsnumret när namnet saknas', () => {
    expect(nisseName(3, ['Kalle'])).toBe('Nisse 3')
    expect(nisseName(3, undefined)).toBe('Nisse 3')
  })

  it('är komplett först när alla fyra val är gjorda', () => {
    expect(complete({ culprit: 'N01', item: 'säck', place: 'ladan', motive: 'avund' })).toBe(true)
    expect(complete({ culprit: 'N01', item: 'säck', place: 'ladan' })).toBe(false)
    expect(complete({})).toBe(false)
  })
})

describe('vinnartext', () => {
  it('namnger vinnaren, med platsnummer när namnet saknas', () => {
    expect(winnerText(2, ['Kalle', 'Lisa'])).toBe('Lisa löste mysteriet!')
    expect(winnerText(4, undefined)).toBe('Nisse 4 löste mysteriet!')
  })
})

describe('utslag (#126)', () => {
  it('nämner alla som ligger lika', () => {
    expect(tiebreakText([1, 2], ['Kalle', 'Lisa'])).toBe('Lika! Kalle och Lisa löste mysteriet. Ett utslag avgör.')
    expect(tiebreakText([1, 2, 4], ['Kalle', 'Lisa'])).toBe('Lika! Kalle, Lisa och Nisse 4 löste mysteriet. Ett utslag avgör.')
  })
})
