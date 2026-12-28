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

it('har Redo på mobilen, men inget att trycka på för den som inte åker i heatet', () => {
  expect(html(game({ round: 2, rounds: 6 }))).toContain('Redo')
  expect(html(game({ round: 2, rounds: 6, watching: true, ready: true }))).not.toContain('<button')
})

it('fördelar går inte att använda mellan rundorna', () => {
  expect(usable(game({}))).toBe(true)
  expect(usable(game({ round: 2, rounds: 6 }))).toBe(false)
})
