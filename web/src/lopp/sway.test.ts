import { describe, expect, it } from 'vitest'
import { createSway } from './sway'

// Testgräns (#1107): kroppens mitt in, sida och orsak ut. Bredden är 10 punkter, så ett utslag räknas efter 1,5.
const body = (center: number) => ({ top: 10, bottom: 58, left: Math.round(center) - 5, right: Math.round(center) + 4, center, spread: 8 })
function setup() {
  const sway = createSway()
  let time = 0
  const send = (center: number | undefined, ms = 100, phase: 'empty' | 'stand' | 'ready' = 'ready') => {
    let last = sway.update(time, { phase, body: center === undefined ? undefined : body(center) })
    for (const end = time + ms; time < end; time += 50) last = sway.update(time, { phase, body: center === undefined ? undefined : body(center) })
    return last
  }
  send(24, 1000)
  return send
}

describe('gungandet i sidled', () => {
  it('mäts mot kroppens bredd, och spelarens vänster är bildens höger', () => {
    const send = setup()
    expect(send(25).side).toBe('mid')
    expect(send(27).side).toBe('left')
    expect(send(21).side).toBe('right')
    expect(send(24).side).toBe('mid')
  })

  it('släpper inte sidan av en liten darrning', () => {
    const send = setup()
    send(27)
    expect(send(25.2).side).toBe('left')
  })

  it('den som står åt ett håll räknas kvar där', () => {
    const send = setup()
    expect(send(28, 10000).side).toBe('left')
  })

  it('går man ur bild blir det mitten, så att ingen driver iväg', () => {
    const send = setup()
    send(28)
    expect(send(undefined).side).toBe('mid')
  })

  it('säger varför det inte blir några skär: syns inte eller för små rörelser', () => {
    const still = setup()
    expect(still(24, 5000).trouble).toBeUndefined()
    const unseen = setup()
    expect(unseen(undefined, 5000, 'stand').trouble).toBe('unseen')
    const small = setup()
    for (let i = 0; i < 12; i++) small(i % 2 ? 24.8 : 23.2, 400)
    expect(small(24.8).trouble).toBe('small')
  })

  it('gungar man ordentligt är inget fel', () => {
    const send = setup()
    for (let i = 0; i < 12; i++) expect(send(i % 2 ? 27 : 21, 400).trouble).toBeUndefined()
  })
})
