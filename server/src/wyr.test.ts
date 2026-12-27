import { describe, expect, it } from 'vitest'
import { QUESTIONS, TRAITS, answer, buddiesFor, everyoneReady, hits, rewards, markReady, next, startWyr } from './wyr.js'

// Testgräns: Would you rather som ren logik. startWyr(spelare) ger första frågan,
// answer() tar emot en spelares val och gissning, hits() ger träffarna vid avslöjandet och next() går till nästa fråga.
// rewards() summerar frågans belöningar vid avslöjandet.
const players = ['a', 'b', 'c', 'd']

describe('buddiesFor', () => {
  it('ger varje spelare en unik nissekompis som aldrig är spelaren själv, för 2 till 30 spelare', () => {
    const everyone = Array.from({ length: 30 }, (_, i) => 'p' + i)
    for (const count of [2, 3, 4, 30]) {
      const group = everyone.slice(0, count)
      for (let round = 0; round < 60; round++) {
        const buddies = buddiesFor(group)
        expect(new Set(Object.values(buddies)).size).toBe(count)
        for (const player of group) {
          expect(buddies[player]).not.toBe(player)
          expect(group).toContain(buddies[player])
        }
      }
    }
  })
})

describe('Would you rather', () => {
  it('drar en variant per grupp och behåller urvalet genom hela spelet', () => {
    for (let variant = 0; variant < 5; variant++) {
      const wyr = startWyr(players, [], limit => variant % limit)
      const expected = Array.from({ length: 8 }, (_, i) => String(i + 1) + 'ABCDE'[variant])
      expect([...wyr.questionIds!].sort()).toEqual(expected)
      if (variant === 0) expect(wyr.questionIds).not.toEqual(expected)
      const following = next({ ...wyr, stage: 'reveal' })
      expect(following).toMatchObject({ index: 1, questionIds: wyr.questionIds })
    }
  })

  it('har 40 frågor med fem svar var och börjar på första frågan', () => {
    // Hela banken innehåller fem varianter per grupp.
    expect(QUESTIONS).toHaveLength(40)
    for (const question of QUESTIONS) expect(question.options).toHaveLength(5)
    const wyr = startWyr(players)
    expect(wyr.index).toBe(0)
    expect(wyr.stage).toBe('placing')
  })

  it('tar emot val och gissning en gång per spelare och ignorerar ogiltiga svar', () => {
    const wyr = startWyr(players)
    expect(answer(wyr, 'a', 5, 0, players)).toBeUndefined()
    expect(answer(wyr, 'a', 0, 5, players)).toBeUndefined()
    expect(answer(wyr, 'a', 0, -1, players)).toBeUndefined()
    expect(answer(wyr, 'a', 1.5, 0, players)).toBeUndefined()
    expect(answer(wyr, 'x', 0, 0, players)).toBeUndefined()
    const once = answer(wyr, 'a', 2, 4, players)!
    expect(once.stage).toBe('placing')
    expect(answer(once, 'a', 1, 1, players)).toBeUndefined()
  })

  it('visar avslöjandet först när alla som krävs har svarat', () => {
    let wyr = startWyr(players)
    for (const player of ['a', 'b', 'c']) wyr = answer(wyr, player, 0, 0, players)!
    expect(wyr.stage).toBe('placing')
    wyr = answer(wyr, 'd', 0, 0, players)!
    expect(wyr.stage).toBe('reveal')
    // Efter avslöjandet går det inte att ändra.
    expect(answer(wyr, 'a', 1, 1, players)).toBeUndefined()
  })

  it('räknar bara spelare som krävs: en frånkopplad stoppar inte avslöjandet', () => {
    let wyr = startWyr(players)
    const online = ['a', 'b', 'c']
    for (const player of online) wyr = answer(wyr, player, 1, 1, online)!
    expect(wyr.stage).toBe('reveal')
  })

  it('ger en träff när gissningen stämmer med kompisens val', () => {
    let wyr = startWyr(['a', 'b', 'c'])
    wyr = { ...wyr, buddies: { a: 'b', b: 'c', c: 'a' } }
    wyr = answer(wyr, 'a', 0, 2, ['a', 'b', 'c'])!
    wyr = answer(wyr, 'b', 2, 1, ['a', 'b', 'c'])!
    wyr = answer(wyr, 'c', 3, 0, ['a', 'b', 'c'])!
    // a gissade 2 om b (b valde 2): träff. b gissade 1 om c (c valde 3): miss. c gissade 0 om a (a valde 0): träff.
    expect(hits(wyr)).toEqual([{ guesser: 'a', buddy: 'b' }, { guesser: 'c', buddy: 'a' }])
  })

  it('går till nästa fråga med rensade val och nya kompisar, och är klar efter åttonde frågan', () => {
    let wyr = startWyr(['a', 'b'])
    for (let question = 0; question < 8; question++) {
      expect(wyr.index).toBe(question)
      wyr = answer(answer(wyr, 'a', 0, 0, ['a', 'b'])!, 'b', 1, 1, ['a', 'b'])!
      expect(next(wyr)).not.toBeUndefined()
      const following = next(wyr)!
      if (following === 'klar') { expect(question).toBe(7); return }
      expect(following.picks).toEqual({})
      expect(following.stage).toBe('placing')
      wyr = following
    }
    throw new Error('Testet borde ha avslutats efter åttonde frågan')
  })

  it('går inte vidare från en fråga som ännu inte avslöjats', () => {
    expect(next(startWyr(players))).toBeUndefined()
  })
})

describe('klar efter avslöjandet', () => {
  const revealed = () => {
    let wyr = startWyr(players)
    for (const player of players) wyr = answer(wyr, player, 0, 0, players)!
    return wyr
  }

  it('går bara att markera sig klar efter avslöjandet och en gång per spelare', () => {
    const placing = startWyr(players)
    expect(markReady(placing, 'a')).toBeUndefined()
    const wyr = revealed()
    expect(markReady(wyr, 'x')).toBeUndefined()
    const once = markReady(wyr, 'a')!
    expect(markReady(once, 'a')).toBeUndefined()
  })

  it('är klar för alla först när varje spelare som krävs har markerat sig', () => {
    let wyr = revealed()
    expect(everyoneReady(wyr, players)).toBe(false)
    for (const player of ['a', 'b', 'c']) wyr = markReady(wyr, player)!
    expect(everyoneReady(wyr, players)).toBe(false)
    // En frånkopplad spelare som inte hunnit markera sig stoppar inte de andra.
    expect(everyoneReady(wyr, ['a', 'b', 'c'])).toBe(true)
    expect(everyoneReady(wyr, [])).toBe(false)
  })

  it('nästa fråga börjar utan markeringar', () => {
    let wyr = revealed()
    for (const player of players) wyr = markReady(wyr, player)!
    const following = next(wyr)
    expect(following).not.toBe('klar')
    expect((following as { ready: string[] }).ready).toEqual([])
  })
})

describe('fem svarsrutor, en per Big Five-drag', () => {
  it('har fem drag och fem svar i varje fråga', () => {
    expect(TRAITS).toHaveLength(5)
    for (const question of QUESTIONS) expect(question.options).toHaveLength(5)
  })

  it('räknar ett poäng för draget som spelaren valde, och poängen följer med till nästa fråga', () => {
    let wyr = startWyr(['a', 'b'])
    wyr = answer(answer(wyr, 'a', 4, 0, ['a', 'b'])!, 'b', 1, 0, ['a', 'b'])!
    expect(wyr.scores.a).toEqual([0, 0, 0, 0, 1])
    expect(wyr.scores.b).toEqual([0, 1, 0, 0, 0])
    const following = next(wyr)
    if (following === 'klar' || !following) throw new Error('förväntade nästa fråga')
    expect(following.scores).toEqual(wyr.scores)
    const again = answer(answer(following, 'a', 4, 0, ['a', 'b'])!, 'b', 1, 0, ['a', 'b'])!
    expect(again.scores.a).toEqual([0, 0, 0, 0, 2])
  })

  it('ger varje spelare åtta poäng fördelade på dragen efter åtta frågor', () => {
    let wyr = startWyr(['a', 'b'])
    for (let question = 0; question < 8; question++) {
      wyr = answer(answer(wyr, 'a', question % 5, 0, ['a', 'b'])!, 'b', 2, 0, ['a', 'b'])!
      if (question === 7) { expect(wyr.scores.a.reduce((x, y) => x + y)).toBe(8); expect(wyr.scores.b).toEqual([0, 0, 8, 0, 0]); return }
      wyr = next(wyr) as ReturnType<typeof startWyr>
    }
  })
})

it('räknar frågans belöningar för egen träff, kompisens träff, båda och ingen', () => {
  let wyr: ReturnType<typeof startWyr> = { ...startWyr(players), buddies: { a: 'b', b: 'c', c: 'd', d: 'a' } }
  for (const player of players) wyr = answer(wyr, player, 0, 'ab'.includes(player) ? 0 : 1, players)!
  expect(rewards(wyr)).toEqual({ a: 50, b: 60, c: 10 })
})

it('den som blev rätt gissad men själv gissade fel får 10 tomtepengar, och den som gissade rätt 50', () => {
  let wyr: ReturnType<typeof startWyr> = { ...startWyr(['a', 'b']), buddies: { a: 'b', b: 'a' } }
  wyr = answer(wyr, 'a', 0, 1, ['a', 'b'])!
  wyr = answer(wyr, 'b', 2, 0, ['a', 'b'])!
  expect(rewards(wyr)).toEqual({ a: 10, b: 50 })
})

it('båda gissningarna rätt ger 60 tomtepengar var', () => {
  let wyr: ReturnType<typeof startWyr> = { ...startWyr(['a', 'b']), buddies: { a: 'b', b: 'a' } }
  wyr = answer(wyr, 'a', 0, 2, ['a', 'b'])!
  wyr = answer(wyr, 'b', 2, 0, ['a', 'b'])!
  expect(rewards(wyr)).toEqual({ a: 60, b: 60 })
})

// Ägaren 2026-12-27: olika nissar att placera varje gång, inte samma kompis om och om igen.
describe('nissekompisen varierar mellan frågorna', () => {
  const everyone = Array.from({ length: 30 }, (_, i) => 'p' + i)
  const following = (wyr: ReturnType<typeof startWyr>, present?: string[]) =>
    next({ ...wyr, stage: 'reveal' }, present) as ReturnType<typeof startWyr>

  it('ger varje spelare alla andra en gång innan någon kommer igen, och aldrig samma två frågor i rad', () => {
    for (const count of [3, 4, 5, 9, 30]) {
      const group = everyone.slice(0, count)
      for (let round = 0; round < 40; round++) {
        let wyr = startWyr(group)
        const seen: Record<string, string[]> = Object.fromEntries(group.map(p => [p, []]))
        for (let question = 0; question < 8; question++) {
          expect(new Set(Object.values(wyr.buddies)).size).toBe(count)
          for (const player of group) {
            expect(wyr.buddies[player]).not.toBe(player)
            const before = seen[player]
            expect(wyr.buddies[player]).not.toBe(before.at(-1))
            const thisCycle = before.slice(before.length - before.length % (count - 1))
            expect(thisCycle).not.toContain(wyr.buddies[player])
            before.push(wyr.buddies[player])
          }
          if (question < 7) wyr = following(wyr)
        }
      }
    }
  })

  it('upprepar inte förra kompisen när en spelare lämnar mitt i, om det går för alla', () => {
    for (let round = 0; round < 200; round++) {
      let wyr = startWyr(['a', 'b', 'c', 'd', 'e'])
      wyr = following(wyr)
      const before = wyr.buddies
      wyr = following(wyr, ['a', 'b', 'c', 'd'])
      for (const player of ['a', 'b', 'c', 'd']) expect(wyr.buddies[player]).not.toBe(before[player])
    }
  })

  it('minns förra kompisen även i ett spel som sparats utan historik', () => {
    for (let round = 0; round < 60; round++) {
      const saved = { ...startWyr(['a', 'b', 'c']), had: undefined }
      const wyr = following(saved)
      for (const player of ['a', 'b', 'c']) expect(wyr.buddies[player]).not.toBe(saved.buddies[player])
    }
  })
})
