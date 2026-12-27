import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { MinigameView } from '@tomteland/shared'
import { Charades } from './Charades'

const none = () => undefined
const round: MinigameView = {
  actor: 1, countdown: 0, reading: 0, remaining: 30000, finished: false,
  teams: [[1, 2], [3, 4]], scores: [2, 2], turn: 1, turns: 2
}
const html = (extra: Partial<MinigameView>) => renderToStaticMarkup(
  <Charades round={{ ...round, ...extra }} tv award={none} protest={none} vote={none} />)

// #511: omgångarna i ett utslag märks, så att alla förstår varför spelet fortsätter.
it('märker omgångarna i ett utslag', () => {
  expect(html({ playoff: [1, 2] })).toContain('Utslag · Omgång 1 av 2')
  expect(html({})).not.toContain('Utslag')
})

// #577: två och tre spelare har egna poäng i stället för lag.
const solo: Partial<MinigameView> = { solo: true, teams: [[1], [2], [3]], scores: [2, 1, 0], turn: 2, turns: 6 }
const names = ['Alva', 'Bo', 'Cim']
const soloHtml = (extra: Partial<MinigameView>, tv = true) => renderToStaticMarkup(
  <Charades round={{ ...round, ...solo, ...extra }} tv={tv} names={names} award={none} protest={none} vote={none} />)
const text = (markup: string) => markup.replace(/<[^>]+>/g, '')

it('visar varje nisses poäng på TV:n, utan lag', () => {
  const shown = text(soloHtml({}))
  expect(shown).toContain('Alva · 2 poäng · Visar nu')
  expect(shown).toContain('Bo · 1 poäng')
  expect(shown).toContain('Cim · 0 poäng')
  expect(shown).not.toMatch(/lag/i)
})

it('visar den egna poängen på mobilen, utan lag', () => {
  const shown = text(soloHtml({ seat: 2, team: 2 }, false))
  expect(shown).toContain('Du har 1 poäng')
  expect(shown).toContain('både du och den som visar ett poäng')
  expect(shown).not.toMatch(/\blag\b|laget/i)
})

it('visar vinnaren och tomtepengarna efter sista charaden', () => {
  const done = { finished: true, winners: [1], payouts: [150, 100, 50] }
  const tv = text(soloHtml(done))
  expect(tv).toContain('Alva vinner!')
  expect(tv).toContain('Bo · 1 poäng · 100 tomtepengar')
  expect(text(soloHtml({ ...done, seat: 3, team: 3 }, false))).toContain('Du fick 50 tomtepengar')
  expect(text(soloHtml({ ...done, winners: [1, 2] }))).toContain('delar segern!')
})

// #905: 50 per rätt gissning delas ut direkt, så summan syns redan under spelet, och ingen pott nämns.
it('visar den nya summan under spelet och efter sista charaden', () => {
  const tv = text(html({ payouts: [100, 100, 50, 50] }))
  expect(tv).toContain('1 poäng'.replace('1', '2') + ' · Visar nu · 100 tomtepengar var')
  const mobile = text(soloHtml({ seat: 2, team: 2, balance: 150 }, false))
  expect(mobile).toContain('Du har 1 poäng och 150 tomtepengar')
  const skipped = text(soloHtml({ finished: true, seat: 1, payouts: [50, 50, 0] }, false))
  expect(skipped).toContain('Du fick 50 tomtepengar')
  expect(skipped).not.toContain('Ingen fick pris')
  expect(text(html({ finished: true, winners: [1], payouts: [100, 100, 0, 0] }))).toContain('var och en fick 100 tomtepengar')
})
