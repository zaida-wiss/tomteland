import { expect, it } from 'vitest'
import { narration, narrationManuscript } from './narration.js'
import { newGame, play, view } from './engine.js'

function started(players = ['a', 'b']) {
  return play(newGame(), { type: 'start', players })!
}
const context = (online = ['a', 'b']) => ({ now: 1000, online })

it('berättarrösten hörs bara på TV:n och aldrig på mobilerna', () => {
  const game = started()
  expect(view(game).narration).toBe('berattare-intro')
  expect(view(game, 'a')).not.toHaveProperty('narration')
})

it('väljer rätt klipp för intro, minispel, charad, val, paus och larm', () => {
  let game = started()
  expect(narration(game)).toBe('berattare-intro')
  for (const player of ['a', 'b']) game = play(game, { type: 'done', player })!
  game = play(game, { type: 'next', player: 'a' }, context())!
  // Under Would you rather finns inget förinspelat klipp.
  expect(narration(game)).toBeUndefined()
  // Förbi resultatlistan (#760) och skärmen med vad som har hänt (#946).
  game = play(game, { type: 'host', action: 'skip' }, context())!
  game = play(game, { type: 'host', action: 'skip' }, context())!
  expect(narration(game)).toMatch(/^berattare-larm-/)
  game = play(game, { type: 'host', action: 'skip' }, context())!
  expect(narration(game)).toBe('berattare-minispel')
  for (const player of ['a', 'b']) game = play(game, { type: 'ready', phase: game.phase, player }, context())!
  expect(narration(game)).toBe('berattare-charad')
  expect(narration({ ...game, paused: true })).toBe('berattare-pausat')
  const round = game.minigame!
  // Ingen väljer vinnare längre (#906): berättaren har inget eget klipp efter tiden.
  expect(view({ ...game, minigame: { ...round, deadline: 0 } }, undefined, 10).narration).toBe('berattare-charad')
  const finished = { ...game, minigame: { ...round, finished: true } }
  // Larmet har sin egen skärm efter Would you rather och spelas inte om efter ett minispel (#946).
  expect(narration(finished)).toBeUndefined()
  expect(narration({ ...finished, news: true })).toMatch(/^berattare-larm-/)
  expect(narration({ ...finished, phase: 'round-3' })).toBeUndefined()
})

it('manuset har ett klipp för varje id, i berättarens ton, och räknar aldrig upp poäng eller pengar', () => {
  const manuscript = narrationManuscript()
  for (const id of ['berattare-intro', 'berattare-minispel', 'berattare-charad', 'berattare-pausat', 'berattare-slut']) {
    expect(manuscript[id], id).toBeTruthy()
  }
  for (const text of Object.values(manuscript)) expect(text).not.toMatch(/tomtepeng|poäng|ställning|\d+ (st|tomte)/i)
})

it('TV:n får introtexten att skriva ut medan alven pratar, och den är kort', () => {
  const game = started()
  const tv = view(game)
  expect(tv.narrationText).toBe(narrationManuscript()['berattare-intro'])
  expect(tv.narrationText!.length).toBeLessThan(140)
})

// #346: texten visas tyst i mobilen, medan ljudet (narration) stannar på TV:n.
it('mobilerna får samma berättartext tyst, utan ljudklippet', () => {
  const game = started()
  const phone = view(game, 'a')
  expect(phone.narrationText).toBe(narrationManuscript()['berattare-intro'])
  expect(phone).not.toHaveProperty('narration')
})

// #718: finalen börjar med diskussion och betänketid. Sagan är inte slut förrän spelet är avgjort.
it('säger inte att sagan är slut förrän gissningarna är bedömda eller en vinnare är utsedd', () => {
  const final = { ...started(), phase: 'final' as const }
  expect(narration(final)).toBeUndefined()
  // Utan rätt svar fortsätter spelet (#312), så sagan är inte slut då.
  expect(narration({ ...final, solved: [] })).toBeUndefined()
  expect(narration({ ...final, solved: ['a'] })).toBe('berattare-slut')
  expect(narration({ ...final, winner: 'a' })).toBe('berattare-slut')
  // #1383: med ett utslag kvar är ingen vinnare utsedd, så sagan är inte slut.
  expect(narration({ ...final, solved: ['a', 'b'], tiebreak: ['a', 'b'] })).toBeUndefined()
})

// #1135: byborna presenteras inte längre, så berättaren lovar inte det.
it('berättarens inledning lovar ingen presentation av nissarna eller byborna', () => {
  expect(narrationManuscript()['berattare-intro']).not.toMatch(/möta|byborna|nissarna/i)
})
