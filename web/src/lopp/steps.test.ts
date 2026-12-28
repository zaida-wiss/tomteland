import { describe, expect, it } from 'vitest'
import { createSteps } from './steps'

// #1143: tre steg som går vidare av sig själva. Sidor in, avklarade steg ut.
describe('tre steg av grönt', () => {
  it('går vidare av sig själv: syns, arm och ben åt höger, arm och ben åt vänster', () => {
    const steps = createSteps()
    expect(steps.update(0, { seen: false }).step).toBe(0)
    expect(steps.update(100, { seen: true }).step).toBe(1)
    // Fel håll räknas inte.
    expect(steps.update(200, { seen: true, stroke: 'left' }).step).toBe(1)
    expect(steps.update(300, { seen: true, stroke: 'right' }).step).toBe(2)
    expect(steps.update(400, { seen: true, stroke: 'left' }).step).toBe(3)
  })

  it('visar ett tips efter en stund, och kameraproblem löser aldrig steg 1 av sig själv', () => {
    const steps = createSteps()
    expect(steps.update(0, { seen: false }).hint).toBeUndefined()
    expect(steps.update(9000, { seen: false }).hint).toMatch(/lampa/)
    expect(steps.update(60000, { seen: false }).step).toBe(0)
  })

  it('går vidare av sig självt när en kant inte nås, så att ingen fastnar', () => {
    const steps = createSteps()
    steps.update(0, { seen: true })
    expect(steps.update(9000, { seen: true }).hint).toMatch(/arm/i)
    expect(steps.update(21000, { seen: true }).step).toBe(2)
    expect(steps.update(42000, { seen: true }).step).toBe(3)
  })
})
