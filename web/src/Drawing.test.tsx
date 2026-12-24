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
  const waiting = renderToStaticMarkup(<DrawingMobile drawing={{ stage: 'waiting', strokes: [], nr: 1, solved: 0, drawer: true }} ready={() => undefined} send={() => undefined} right={() => undefined} skip={() => undefined} undo={() => undefined} clear={() => undefined} />)
  expect(waiting).toContain('Jag är redo')
  expect(waiting).not.toContain('Katt')
  const drawing = renderToStaticMarkup(<DrawingMobile drawing={{ stage: 'drawing', remaining: 100000, strokes: [], nr: 1, solved: 0, drawer: true, word: 'Katt' }} ready={() => undefined} send={() => undefined} right={() => undefined} skip={() => undefined} undo={() => undefined} clear={() => undefined} />)
  expect(drawing).toContain('Katt')
  expect(drawing).toContain('<svg')
})

it('andra på mobilen ser inte ordet och kan inte trycka på Jag är redo', () => {
  const html = renderToStaticMarkup(<DrawingMobile drawing={{ stage: 'drawing', remaining: 100000, strokes: [stroke], nr: 1, solved: 0 }} ready={() => undefined} send={() => undefined} right={() => undefined} skip={() => undefined} undo={() => undefined} clear={() => undefined} />)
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
const mobile = (extra: object) => renderToStaticMarkup(<DrawingMobile drawing={{ stage: 'drawing', strokes: [], nr: 2, solved: 1, drawer: true, word: 'Hund', ...extra }} ready={none} send={none} right={none} skip={none} undo={none} clear={none} />)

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

// #505: lag, turordning och vinnare. Färg är aldrig ensam signal: varje lag har en egen form och ett nummer.
const names = ['Ada', 'Bo', 'Cia', 'Dan']
const match = { teams: [[1, 3], [2, 4]], team: 1, drawer: 2, scores: [1, 0] }
const tvHtml = (extra: object) => renderToStaticMarkup(<DrawingTv names={names} drawing={{ stage: 'waiting', strokes: [], nr: 1, solved: 0, match, ...extra }} />)
const mobileHtml = (extra: object) => renderToStaticMarkup(<DrawingMobile drawing={{ stage: 'waiting', strokes: [], nr: 1, solved: 0, match: { ...match, mine: 0 }, ...extra }} ready={none} send={none} right={none} skip={none} undo={none} clear={none} />)

it('TV:n visar lagen före start och vem som ritar härnäst', () => {
  const html = tvHtml({})
  for (const text of ['▲ Lag 1', 'Ada, Cia', '● Lag 2', 'Bo, Dan', 'Bo ritar för ● Lag 2']) expect(html).toContain(text)
})

it('TV:n visar resultatet och hur många tomtepengar var och en får', () => {
  const html = tvHtml({ stage: 'finished', match: { ...match, scores: [3, 1], result: { winners: [0], share: 100 } } })
  expect(html).toContain('▲ Lag 1 vinner')
  expect(html).toContain('100 tomtepengar var')
  expect(html).toContain('3 ord')
  expect(html).not.toContain('ritar för')
})

it('varje mobil visar vilket lag man är med i, och vinnarna vad de får', () => {
  expect(mobileHtml({})).toContain('Du är med i ▲ Lag 1')
  expect(mobileHtml({ drawer: true })).toContain('Du är med i ▲ Lag 1')
  const won = mobileHtml({ stage: 'finished', match: { ...match, mine: 0, result: { winners: [0], share: 100 } } })
  expect(won).toContain('Ditt lag vann')
  expect(won).toContain('100 tomtepengar')
  const lost = mobileHtml({ stage: 'finished', match: { ...match, mine: 1, result: { winners: [0], share: 100 } } })
  expect(lost).toContain('▲ Lag 1 vann')
  expect(lost).not.toContain('Ditt lag vann')
})

// #509: bara ritaren har ljudknappen, och bara medan ordet är synligt för ritaren.
it('ritaren har ljudknappen under turen, och andra har den inte', () => {
  const drawing = { stage: 'drawing' as const, remaining: 100000, strokes: [], nr: 1, solved: 0, drawer: true, word: 'Katt', clip: 'rita-vardag-1' }
  const props = { ready: () => undefined, send: () => undefined, right: () => undefined, skip: () => undefined, undo: () => undefined, clear: () => undefined }
  expect(renderToStaticMarkup(<DrawingMobile drawing={drawing} {...props} />)).toContain('aria-label="Läs upp"')
  expect(renderToStaticMarkup(<DrawingMobile drawing={{ ...drawing, drawer: undefined, word: undefined, clip: undefined }} {...props} />)).not.toContain('Läs upp')
  expect(renderToStaticMarkup(<DrawingMobile drawing={{ ...drawing, stage: 'finished' }} {...props} />)).not.toContain('Läs upp')
})

// #507: ångra och börja om finns för ritaren, med namn, och syns inte för andra.
it('ritaren har Ångra och Börja om i marginalen, och andra har dem inte', () => {
  const drawing = { stage: 'drawing' as const, remaining: 100000, strokes: [stroke], nr: 1, solved: 0, drawer: true, word: 'Katt' }
  const props = { ready: () => undefined, send: () => undefined, right: () => undefined, skip: () => undefined, undo: () => undefined, clear: () => undefined }
  const html = renderToStaticMarkup(<DrawingMobile drawing={drawing} {...props} />)
  expect(html).toContain('aria-label="Ångra"')
  expect(html).toContain('aria-label="Börja om"')
  expect(renderToStaticMarkup(<DrawingMobile drawing={{ ...drawing, drawer: undefined, word: undefined }} {...props} />)).not.toContain('Ångra')
})

// #733: TV:n visar med symbol och text att man väntar på ritaren, och klockan står still.
it('TV:n säger att man väntar när ritaren är frånkopplad', () => {
  const html = renderToStaticMarkup(<DrawingTv drawing={{ stage: 'drawing', remaining: 90000, strokes: [], nr: 1, solved: 0, away: true }} />)
  expect(html).toContain('Väntar på ritaren')
  expect(html).toContain('⏸')
})

// #732: strecket syns på TV:n innan fingret lyfts.
it('TV:n visar ett pågående streck innan det är klart', () => {
  const live = { points: [[0.1, 0.1], [0.5, 0.5]] as [number, number][], color: 'blått', width: 7 }
  const html = renderToStaticMarkup(<DrawingTv drawing={{ stage: 'drawing', remaining: 90000, strokes: [], nr: 1, solved: 0, live }} />)
  expect(html).toContain('<polyline')
  expect(html).toContain('#1f5bd6')
})
