import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { HostBar } from './HostControls'

// #1288: valen före ett spel, som symbol i marginalen för TV:n och TV-kontrollen.
const game = (preparation: Partial<NonNullable<GameView['preparation']>>) => ({
  phase: 'round-1', mode: 'mini', names: ['Lisa', 'Olle'],
  preparation: { about: '', missing: [], votes: 0, voted: false, ready: false, ...preparation }
}) as unknown as GameView
const bar = (view: GameView, props: { viewer?: boolean, remote?: boolean } = {}) =>
  renderToStaticMarkup(<HostBar game={view} {...props} host={() => {}} end={() => {}} />)
const actors = [{ seat: 1, on: true }, { seat: 2, on: false }]

it.each([{}, { remote: true }])('erbjuder kortare spel och val av vilka som visar, hopfällt och inte förvalt', props => {
  const shown = bar(game({ short: false, actors }), props)
  expect(shown).toContain('<details class="forval"><summary aria-label="Val före spelet"')
  expect(shown).toContain('aria-pressed="false">Kortare spel')
  expect(shown).toContain('✓ Lisa')
  expect(shown).not.toContain('✓ Olle')
})

it('markerar det valda med mer än färg', () => {
  expect(bar(game({ short: true }))).toContain('✓ Kortare spel')
})

it('visar inget för tittare eller när spelet inte har några val', () => {
  expect(bar(game({ short: false, actors }), { viewer: true })).not.toContain('Val före spelet')
  expect(bar(game({}))).not.toContain('Val före spelet')
})
