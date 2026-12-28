import { describe, expect, it } from 'vitest'
import { createSteps } from './steps'

// #1143: tre steg som går vidare av sig själva. Sidor in, avklarade steg ut.
describe('tre steg av grönt', () => {
  it('går vidare av sig själv: syns, vänster kant, höger kant', () => {
    const steps = createSteps()
    expect(steps.update(0, { seen: false, side: 'mid' }).step).toBe(0)
    expect(steps.update(100, { seen: true, side: 'mid' }).step).toBe(1)
    // Fel håll räknas inte.
    expect(steps.update(200, { seen: true, side: 'right' }).step).toBe(1)
    expect(steps.update(300, { seen: true, side: 'left' }).step).toBe(2)
    expect(steps.update(400, { seen: true, side: 'right' }).step).toBe(3)
  })

  it('visar ett tips efter en stund, och kameraproblem löser aldrig steg 1 av sig själv', () => {
    const steps = createSteps()
    expect(steps.update(0, { seen: false, side: 'mid' }).hint).toBeUndefined()
    expect(steps.update(9000, { seen: false, side: 'mid' }).hint).toMatch(/lampa/)
    expect(steps.update(60000, { seen: false, side: 'mid' }).step).toBe(0)
  })

  it('går vidare av sig självt när en kant inte nås, så att ingen fastnar', () => {
    const steps = createSteps()
    steps.update(0, { seen: true, side: 'mid' })
    expect(steps.update(9000, { seen: true, side: 'mid' }).hint).toMatch(/Gunga/)
    expect(steps.update(21000, { seen: true, side: 'mid' }).step).toBe(2)
    expect(steps.update(42000, { seen: true, side: 'mid' }).step).toBe(3)
  })
})
