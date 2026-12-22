import { describe, expect, test } from 'vitest'
import { spelbok, type Lager } from './spelbokslager'
import { exempelbok } from './exempelbok'

// Publikt gränssnitt: exempelbok(bok, iUtvecklingsvyn) fyller en tom spelbok med påhittade anteckningar (#268).
function minneslager(): Lager {
  const data = new Map<string, string>()
  return { getItem: k => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: k => void data.delete(k) }
}

describe('exempelbok', () => {
  test('en tom bok i utvecklingsvyn får anteckningar', () => {
    const bok = spelbok(minneslager(), 'rum1')
    exempelbok(bok, true)
    expect(bok.las().split('\n').length).toBeGreaterThanOrEqual(3)
  })

  test('egna anteckningar skrivs aldrig över', () => {
    const bok = spelbok(minneslager(), 'rum1')
    bok.skriv('mitt eget')
    exempelbok(bok, true)
    expect(bok.las()).toBe('mitt eget')
  })

  test('utanför utvecklingsvyn förblir boken tom', () => {
    const bok = spelbok(minneslager(), 'rum1')
    exempelbok(bok, false)
    expect(bok.las()).toBe('')
  })
})
