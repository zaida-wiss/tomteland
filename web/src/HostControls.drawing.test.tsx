import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import type { GameView } from '@tomteland/shared'
import { HostBar } from './HostControls'

// #725: Rita-gissa ligger i spelordningen, så TV:n måste kunna hoppa över det som andra minispel.
const bar = (result?: object) => renderToStaticMarkup(<HostBar game={{ phase: 'round-2', drawing: { match: { payouts: result && [] } } } as unknown as GameView} host={() => {}} end={() => {}} />)

it('TV:n kan hoppa över Rita-gissa medan matchen pågår, men inte efter resultatet', () => {
  expect(bar()).toContain('aria-label="Hoppa över minispelet"')
  expect(bar({ winners: [], share: 0 })).not.toContain('Hoppa över minispelet')
})
