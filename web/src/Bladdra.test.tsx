import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { Profiles } from './Profiles'
import { swipeStep } from './useSwipe'

const mine: ElfProfile = { id: 'N05', seat: 1, name: 'Bus-Nisse', playerName: 'Kim', level: 'adult', coins: 0, status: 'online' }
const own = (phase: string, rest: Partial<GameView> = {}) => renderToStaticMarkup(<Profiles shared={false} profiles={[mine]} game={{ phase, ...rest } as GameView}
  reroll={() => {}} rename={() => {}} browse={() => {}} near={['N04', 'N06']} />)

it('svep åt vänster går till nästa och åt höger till föregående, korta svep räknas inte', () => {
  expect(swipeStep(-60)).toBe(1)
  expect(swipeStep(60)).toBe(-1)
  expect(swipeStep(20)).toBe(0)
})

it('lobbyn har pilar för figuren, kvar tärningen och kanten av grannfigurerna', () => {
  const markup = own('lobby')
  for (const label of ['Föregående nissefigur', 'Nästa nissefigur', 'Slumpa ny nissefigur'])
    expect(markup).toContain(`aria-label="${label}"`)
  expect(markup).toContain('data-nisse="N04"')
  expect(markup).toContain('data-nisse="N06"')
  // Beslut 2026-12-28: namnet följer kroppen.
  expect(markup).not.toContain('nissenamn')
})

const NAMNVAL = ['Föregående nissenamn', 'Nästa nissenamn', 'Slumpa nytt nissenamn', 'Ändra: Ditt nissenamn']

it('i Bara minispel går nissenamnet att byta, i lobbyn och vid menyn', () => {
  for (const markup of [own('lobby', { mode: 'mini' }), own('round-2', { mode: 'mini', menu: [] })])
    for (const label of NAMNVAL) expect(markup).toContain(label)
  // Vid menyn ligger kroppen fast.
  expect(own('round-2', { mode: 'mini', menu: [] })).not.toContain('nissefigur')
})

it('i hela spelet och mitt i ett minispel går det inte att byta namn', () => {
  for (const markup of [own('lobby', { mode: 'full' }), own('intro'), own('round-2', { mode: 'mini' })])
    expect(markup).not.toContain('nissenamn')
})

it('efter start går det inte att byta', () => {
  expect(own('mystery')).not.toContain('Nästa nisse')
})
