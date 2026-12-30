import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { Preparation } from './Preparation'
import { usable } from './Fordelar'

// #1075: samma Redo-vy inför varje runda.
const game = (preparation: Partial<NonNullable<GameView['preparation']>>, me = true) => ({
  paused: false, needed: 2, names: ['Lisa', 'Olle'], ...me && { me: {} },
  preparation: { about: 'Förklaringen.', missing: [1, 2], votes: 0, voted: false, ready: false, ...preparation }
}) as unknown as GameView
const html = (view: GameView) => renderToStaticMarkup(<Preparation game={view} choose={() => {}} />)

it('säger vilken omgång som kommer och vilka som väntas, utan att förklara spelet igen', () => {
  const shown = html(game({ round: 2, rounds: 6 }, false))
  expect(shown).toContain('Omgång 2 av 6')
  expect(shown).toContain('Lisa, Olle')
  expect(shown).not.toContain('Förklaringen.')
  expect(shown).not.toContain('Snart minispel')
})

it('har Redo på mobilen', () => {
  expect(html(game({ round: 2, rounds: 6 }))).toContain('Redo')
})

// #1159: skridskobanornas gemensamma uppställning.
it('säger att alla ställer in samtidigt och visar vilka som är klara', () => {
  const shown = html(game({ round: 1, rounds: 6, klara: [2], missing: [1] }, false))
  expect(shown).toContain('Ställ in mobilerna')
  expect(shown).toContain('Sedan turas ni om.')
  expect(shown).toContain('Klara: Olle')
  expect(shown).toContain('Väntar på Lisa')
  expect(shown).not.toContain('Omgång 1')
})

it('fördelar går inte att använda mellan rundorna', () => {
  expect(usable(game({}))).toBe(true)
  expect(usable(game({ round: 2, rounds: 6 }))).toBe(false)
})

// #1288: valen före ett spel. Förvalt får alla köra, och inget av valen krävs.
const controls = (view: GameView) => renderToStaticMarkup(<Preparation game={view} choose={() => {}} host={() => {}} />)
const actors = [{ seat: 1, on: true }, { seat: 2, on: false }]

it('erbjuder kortare spel och val av vilka som visar, hopfällt och inte förvalt', () => {
  const shown = controls(game({ short: false, actors }, false))
  expect(shown).toContain('aria-pressed="false">Kortare spel')
  expect(shown).toContain('<details><summary>Välj vilka som ritar eller visar</summary>')
  expect(shown).toContain('✓ Lisa')
  expect(shown).not.toContain('✓ Olle')
})

it('markerar det valda med mer än färg', () => {
  expect(controls(game({ short: true }, false))).toContain('✓ Kortare spel')
})

it('visar inga val utan styrning eller när spelet inte har några', () => {
  expect(html(game({ short: false, actors }, false))).not.toContain('Kortare spel')
  expect(controls(game({}, false))).not.toContain('<button')
})
