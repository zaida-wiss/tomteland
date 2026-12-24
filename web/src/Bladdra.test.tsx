import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { Profiles } from './Profiles'
import { swipeStep } from './useSwipe'

const mine: ElfProfile = { id: 'N05', seat: 1, name: 'Bus-Nisse', playerName: 'Kim', level: 'adult', coins: 0, status: 'online' }
const own = (phase: string) => renderToStaticMarkup(<Profiles shared={false} profiles={[mine]} game={{ phase } as GameView}
  reroll={() => {}} rename={() => {}} browse={() => {}} near={['N04', 'N06']} />)

it('svep åt vänster går till nästa och åt höger till föregående, korta svep räknas inte', () => {
  expect(swipeStep(-60)).toBe(1)
  expect(swipeStep(60)).toBe(-1)
  expect(swipeStep(20)).toBe(0)
})

it('lobbyn har pilar för figur och namn, kvar tärningar och kanten av grannfigurerna', () => {
  const markup = own('lobby')
  for (const label of ['Föregående nissefigur', 'Nästa nissefigur', 'Föregående nissenamn', 'Nästa nissenamn', 'Slumpa ny nissefigur', 'Slumpa nytt nissenamn'])
    expect(markup).toContain(`aria-label="${label}"`)
  expect(markup).toContain('data-nisse="N04"')
  expect(markup).toContain('data-nisse="N06"')
})

it('efter start går det inte att byta', () => {
  expect(own('mystery')).not.toContain('Nästa nisse')
})
