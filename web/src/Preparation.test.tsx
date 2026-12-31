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

// Ägaren 2026-12-31 (#1369) ersätter att fördelar inte används mellan rundorna.
it('fördelar går att använda även mellan rundorna', () => {
  expect(usable(game({}))).toBe(true)
  expect(usable(game({ round: 2, rounds: 6 }))).toBe(true)
})
