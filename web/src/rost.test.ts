import { expect, it } from 'vitest'
import { duckWhile } from './julmusik'

// Ägaren 2026-12-28 (#1132): en sak i taget. Ett nytt talklipp tystar det förra.
class Clip extends EventTarget {
  paused = true
  play() { this.paused = false; this.dispatchEvent(new Event('playing')) }
  pause() { if (this.paused) return; this.paused = true; this.dispatchEvent(new Event('pause')) }
}

it('två talklipp hörs aldrig samtidigt', () => {
  const [first, second] = [new Clip(), new Clip()]
  duckWhile(first)
  duckWhile(second)
  first.play()
  second.play()
  expect([first.paused, second.paused]).toEqual([true, false])
  first.play()
  expect([first.paused, second.paused]).toEqual([false, true])
})

// #1138: ett skämt i förbifarten klipper aldrig av någon.
it('ett skämt tystar inte den som redan talar', () => {
  const [other, quip] = [new Clip(), new Clip()]
  duckWhile(other)
  duckWhile(quip, true)
  other.play()
  quip.play()
  expect(other.paused).toBe(false)
  other.pause()
  quip.pause()
})
