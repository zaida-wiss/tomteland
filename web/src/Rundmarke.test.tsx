import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { Rundmarke } from './Rundmarke'

// #1283 och #1231: detektivstugan och auktionssalen är egna platser mellan de vanliga. Då står ingen prick på ”nu”.
const badge = (game: Partial<GameView>) => renderToStaticMarkup(<Rundmarke game={game as GameView} fas="Runda" />)
const count = (html: string, state: string) => html.match(new RegExp(`class="prick" data-state="${state}"`, 'g'))?.length ?? 0
const auction = { items: [], resolved: false, acted: [] }

it.each([
  ['på plats 3', { phase: 'round-3' as const }, 'Plats 3 av 10', [2, 1, 7]],
  ['i detektivstugan efter plats 3', { phase: 'round-3' as const, wait: { after: true, remaining: 1000 } }, 'Detektivstugan, efter plats 3 av 10', [3, 0, 7]],
  ['i auktionssalen efter plats 3', { phase: 'round-3' as const, auction }, 'Auktionssalen, efter plats 3 av 10', [3, 0, 7]],
  // Den första auktionen: spelet har bytt runda men inte kommit fram till plats 2.
  ['i auktionssalen efter torget', { phase: 'round-2' as const, auction: { ...auction, opening: true } }, 'Auktionssalen, efter plats 1 av 10', [1, 0, 9]]
])('rundmärket %s', (_, game, label, [besokt, nu, kommande]) => {
  const html = badge(game)
  expect(html).toContain(`aria-label="${label}"`)
  expect([count(html, 'besokt'), count(html, 'nu'), count(html, 'kommande')]).toEqual([besokt, nu, kommande])
})
