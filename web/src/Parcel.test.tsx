import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { ParcelMobile, ParcelTv } from './Parcel'

// #1014: paketet som sprängs (paketet.md).
type Parcel = NonNullable<GameView['parcel']>
const view = (count: number, extra: Partial<Parcel> = {}): Parcel => ({
  round: 2, rounds: 3, stage: 'playing', holder: 1, ms: 12_400,
  players: Array.from({ length: count }, (_, i) => ({ seat: i + 1, points: i === 0 ? 12 : 0, total: i * 3, soot: false })), ...extra
})
const tv = (parcel: Parcel) => renderToStaticMarkup(<ParcelTv parcel={parcel} names={['Tindra', 'Flinga']} profiles={[]} paused={false} />)

it('TV:n visar alla tomtar, omgången och poängen ovanför den som håller', () => {
  const html = tv(view(30))
  expect(html.match(/data-seat=/g)).toHaveLength(30)
  expect(html).toContain('Omgång 2 av 3')
  // Med många tomtar står bara siffran ovanför den som håller.
  expect(html).toContain('>12</b>')
  expect(tv(view(6))).toContain('12 poäng')
  expect(html).toContain('Tindra')
  expect(html).toContain('Tick')
  // Två rader när det behövs.
  expect(html).toContain('--kolumner:15')
  expect(tv(view(6))).toContain('--kolumner:6')
})

it('smällen visas med text och sot, och den som det smällde för får noll', () => {
  const players = view(3).players.map(p => ({ ...p, soot: p.seat === 2 }))
  const html = tv(view(3, { stage: 'boom', holder: 2, ms: undefined, players }))
  expect(html).toContain('PANG')
  expect(html).toContain('Det smällde för Flinga')
  expect(html).toContain('parcel-sot')
  expect(html).not.toContain('Tick')
})

it('bara den som håller paketet har en knapp på mobilen', () => {
  const holding = renderToStaticMarkup(<ParcelMobile parcel={view(3, { mine: true })} pass={() => {}} />)
  expect(holding).toContain('Skicka vidare')
  expect(holding).toContain('<button')
  const waiting = renderToStaticMarkup(<ParcelMobile parcel={view(3, { mine: false })} pass={() => {}} />)
  expect(waiting).not.toContain('<button')
  expect(waiting).toContain('Titta på TV:n')
})
