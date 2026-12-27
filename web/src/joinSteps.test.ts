import { describe, expect, it } from 'vitest'
import { joinStep } from './joinSteps'

// Anslutningen (#899): foto, namn och nivå, nisse, ansikte, nissenamn. Ordningen står i NISSAR_SPEC.
describe('anslutningens steg', () => {
  const named = { photoDone: true, name: 'Kim', level: 'adult' as const }

  it('börjar med fotot, sedan namnet och valet barn eller vuxen', () => {
    expect(joinStep({})).toBe('photo')
    expect(joinStep({ photoDone: true })).toBe('name')
    expect(joinStep({ photoDone: true, name: 'Kim' })).toBe('name')
  })

  it('sedan väljer man nisse, och placerar ansiktet om man tog ett foto', () => {
    expect(joinStep({ ...named, raw: 'data:image/jpeg;base64,x' })).toBe('nisse')
    expect(joinStep({ ...named, raw: 'data:image/jpeg;base64,x', picked: true })).toBe('face')
  })

  it('utan foto, eller med placerat ansikte, visas nissenamnet', () => {
    expect(joinStep({ ...named, picked: true })).toBe('arrive')
  })
})
