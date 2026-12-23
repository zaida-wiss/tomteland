import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { DrawingMobile, DrawingTv, strokeLimit } from './Drawing'

const stroke = { points: [[0.1, 0.1], [0.9, 0.9]] as [number, number][], color: 'svart', width: 7 }

// #503: ordet syns bara för ritaren på mobilen. TV:n visar det först när tiden är slut.
it('TV:n visar strecken men inte ordet medan turen pågår', () => {
  const html = renderToStaticMarkup(<DrawingTv drawing={{ stage: 'drawing', remaining: 90000, strokes: [stroke] }} />)
  expect(html).toContain('<polyline')
  expect(html).toContain('Ritar nu')
  expect(html).not.toContain('Ordet var')
})

it('TV:n visar ordet när tiden är slut', () => {
  const html = renderToStaticMarkup(<DrawingTv drawing={{ stage: 'finished', word: 'Katt', strokes: [stroke] }} />)
  expect(html).toContain('Ordet var')
  expect(html).toContain('Katt')
})

it('ritaren ser Jag är redo före läsningen och ordet under hela turen', () => {
  const waiting = renderToStaticMarkup(<DrawingMobile drawing={{ stage: 'waiting', strokes: [], drawer: true }} ready={() => undefined} send={() => undefined} />)
  expect(waiting).toContain('Jag är redo')
  expect(waiting).not.toContain('Katt')
  const drawing = renderToStaticMarkup(<DrawingMobile drawing={{ stage: 'drawing', remaining: 100000, strokes: [], drawer: true, word: 'Katt' }} ready={() => undefined} send={() => undefined} />)
  expect(drawing).toContain('Katt')
  expect(drawing).toContain('<svg')
})

it('andra på mobilen ser inte ordet och kan inte trycka på Jag är redo', () => {
  const html = renderToStaticMarkup(<DrawingMobile drawing={{ stage: 'drawing', remaining: 100000, strokes: [stroke] }} ready={() => undefined} send={() => undefined} />)
  expect(html).not.toContain('Jag är redo')
  expect(html).toContain('Titta på TV:n')
})

// Gränserna är samma som på servern: 500 punkter per streck och 10 000 per tur.
it('räknar hur många punkter som får ritas i nästa streck', () => {
  expect(strokeLimit([])).toBe(500)
  expect(strokeLimit([stroke])).toBe(500)
  expect(strokeLimit([{ ...stroke, points: Array.from({ length: 9900 }, () => [0.5, 0.5] as [number, number]) }])).toBe(100)
  expect(strokeLimit([{ ...stroke, points: Array.from({ length: 10000 }, () => [0.5, 0.5] as [number, number]) }])).toBe(0)
})
