import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { HostBar } from './HostControls'
import { TvKontroll } from './TvKontroll'

// #1213: TV-kontrollen. Spelaren får bara det som för spelet framåt.
const labels = (game: object, remote = true) => [...renderToStaticMarkup(
  <HostBar remote={remote} game={{ players: [], done: [], starters: [], ...game } as never} host={() => {}} end={() => {}} />)
  .matchAll(/aria-label="([^"]*)"/g)].map(match => match[1])

it('mobilen med kontrollen har bara pausa och hoppa över, aldrig avsluta, börja om eller ljud', () => {
  expect(labels({ phase: 'intro' })).toEqual(['TV-kontrollen', 'Pausa spelet', 'Hoppa över introt'])
  expect(labels({ phase: 'round-2', paused: true })).toEqual(['TV-kontrollen', 'Fortsätt spelet'])
})

it('mobilen med kontrollen kan inte byta utmaning, gå till menyn eller korta betänketiden', () => {
  expect(labels({ phase: 'round-2', bet: { stage: 'ready' } })).not.toContain('Byt utmaning')
  expect(labels({ phase: 'round-2', mode: 'mini', preparation: {} })).not.toContain('Tillbaka till menyn')
  expect(labels({ phase: 'final', final: { closed: false, clock: { stage: 'thinking' } } })).not.toContain('Avsluta slutgissningen')
  expect(labels({ phase: 'final', final: { closed: false, clock: { stage: 'thinking' } } }, false)).toContain('Avsluta slutgissningen')
})

const players = [{ seat: 1, name: 'Ada' }, { seat: 2, name: 'Bo' }]

it('TV:ns ikon har ett namn och visar vem som styr, inte bara med färg', () => {
  expect(renderToStaticMarkup(<TvKontroll players={players} hand={() => {}} />)).toContain('aria-label="Lämna TV-kontrollen till en spelare"')
  const held = renderToStaticMarkup(<TvKontroll players={players} holder={2} hand={() => {}} />)
  expect(held).toContain('aria-label="Bo styr TV:n. Ta tillbaka eller byt"')
  expect(held).toContain('>Bo</span>')
})
