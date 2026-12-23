import { describe, expect, it } from 'vitest'
import { queuePosition, queueSize, frontScale } from './lobbyQueue'

describe('kön till portalen', () => {
  it('går i den ordning nissarna kom, och den som är i portalen räknas sist', () => {
    expect([0, 1, 2].map(i => queuePosition(i, 0, 3))).toEqual([2, 0, 1])
  })
  it('flyttar den som just varit i portalen sist', () => {
    expect([0, 1, 2].map(i => queuePosition(i, 1, 3))).toEqual([1, 2, 0])
  })
  it('gör de främsta större', () => {
    expect(frontScale(0, 4)).toBe(1)
    expect(frontScale(1, 4)).toBeLessThan(1)
    expect(frontScale(3, 4)).toBeLessThan(frontScale(1, 4))
    expect(frontScale(0, 1)).toBe(1)
  })
  it('få nissar står stora, och fler än åtta står inte i kö alls (#591)', () => {
    expect([1, 6, 7, 8, 9, 30].map(queueSize)).toEqual(['big', 'big', 'medium', 'medium', 'none', 'none'])
  })
})
