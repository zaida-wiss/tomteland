import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { DrawingMobile, DrawingTv, strokeLimit } from './Drawing'

const stroke = { points: [[0.1, 0.1], [0.9, 0.9]] as [number, number][], color: 'svart', width: 7 }

// #503: ordet syns bara för ritaren på mobilen. TV:n visar det först när tiden är slut.
it('TV:n visar strecken men inte ordet medan turen pågår', () => {
  const html = renderToStaticMarkup(<DrawingTv drawing={{ stage: 'drawing', remaining: 90000, strokes: [stroke], nr: 1, solved: 0 }} />)
  expect(html).toContain('<polyline')
  expect(html).toContain('Ritar nu')
  expect(html).not.toContain('Ordet var')
})

it('TV:n visar ordet när tiden är slut', () => {
  const html = renderToStaticMarkup(<DrawingTv drawing={{ stage: 'finished', word: 'Katt', strokes: [stroke], nr: 1, solved: 0 }} />)
  expect(html).toContain('Ordet var')
  expect(html).toContain('Katt')
})

it('ritaren ser Jag är redo före läsningen och ordet under hela turen', () => {
  const waiting = renderToStaticMarkup(<DrawingMobile drawing={{ stage: 'waiting', strokes: [], nr: 1, solved: 0, drawer: true }} ready={() => undefined} send={() => undefined} right={() => undefined} skip={() => undefined} />)
  expect(waiting).toContain('Jag är redo')
  expect(waiting).not.toContain('Katt')
  const drawing = renderToStaticMarkup(<DrawingMobile drawing={{ stage: 'drawing', remaining: 100000, strokes: [], nr: 1, solved: 0, drawer: true, word: 'Katt' }} ready={() => undefined} send={() => undefined} right={() => undefined} skip={() => undefined} />)
  expect(drawing).toContain('Katt')
  expect(drawing).toContain('<svg')
})

it('andra på mobilen ser inte ordet och kan inte trycka på Jag är redo', () => {
  const html = renderToStaticMarkup(<DrawingMobile drawing={{ stage: 'drawing', remaining: 100000, strokes: [stroke], nr: 1, solved: 0 }} ready={() => undefined} send={() => undefined} right={() => undefined} skip={() => undefined} />)
  expect(html).not.toContain('Jag är redo')
  expect(html).toContain('Titta på TV:n')
})

// Gränserna är samma som på servern: 500 punkter per streck och 10 000 per tur.
it('räknar hur många punkter som får ritas i nästa streck', () => {
  expect(strokeLimit([])).toBe(500)
  // Punkter i tömda teckningar räknas också mot turens gräns (#504).
  expect(strokeLimit([], 9900)).toBe(100)
  expect(strokeLimit([stroke])).toBe(500)
  expect(strokeLimit([{ ...stroke, points: Array.from({ length: 9900 }, () => [0.5, 0.5] as [number, number]) }])).toBe(100)
  expect(strokeLimit([{ ...stroke, points: Array.from({ length: 10000 }, () => [0.5, 0.5] as [number, number]) }])).toBe(0)
})

// #504: rätt gissning ger ett nytt ord.
const none = () => undefined
const mobile = (extra: object) => renderToStaticMarkup(<DrawingMobile drawing={{ stage: 'drawing', strokes: [], nr: 2, solved: 1, drawer: true, word: 'Hund', ...extra }} ready={none} send={none} right={none} skip={none} />)

it('TV:n visar rätt svar och hur många ord laget har klarat', () => {
  const html = renderToStaticMarkup(<DrawingTv drawing={{ stage: 'drawing', strokes: [], nr: 2, solved: 1, answer: 'Katt' }} />)
  expect(html).toContain('Rätt svar')
  expect(html).toContain('Katt')
  expect(html).toContain('klarat 1 ord')
})

it('TV:n visar både det sista rätta antalet och ordet som inte hanns med', () => {
  const html = renderToStaticMarkup(<DrawingTv drawing={{ stage: 'finished', strokes: [], nr: 3, solved: 2, answer: 'Katt', word: 'Hund' }} />)
  expect(html).toContain('klarat 2 ord')
  expect(html).toContain('Hund')
  expect(html).not.toContain('Katt')
})

it('ritaren har Rätt och Hoppa över medan klockan går, och överhoppet försvinner när det är använt', () => {
  expect(mobile({})).toContain('>Rätt</button>')
  expect(mobile({})).toContain('aria-label="Hoppa över ordet"')
  expect(mobile({ skipped: true })).not.toContain('Hoppa över')
  for (const stage of ['reading', 'finished']) {
    expect(mobile({ stage })).not.toContain('>Rätt</button>')
    expect(mobile({ stage })).not.toContain('Hoppa över')
  }
})
