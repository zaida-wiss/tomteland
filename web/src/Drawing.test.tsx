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

// #505: lag, turordning och vinnare. Färg är aldrig ensam signal: varje lag har en egen form och ett nummer.
const names = ['Ada', 'Bo', 'Cia', 'Dan']
const match = { teams: [[1, 3], [2, 4]], team: 1, drawer: 2, scores: [1, 0] }
const tvHtml = (extra: object) => renderToStaticMarkup(<DrawingTv names={names} drawing={{ stage: 'waiting', strokes: [], nr: 1, solved: 0, match, ...extra }} />)
const mobileHtml = (extra: object) => renderToStaticMarkup(<DrawingMobile drawing={{ stage: 'waiting', strokes: [], nr: 1, solved: 0, match: { ...match, mine: 0 }, ...extra }} ready={none} send={none} right={none} skip={none} />)

it('TV:n visar lagen före start och vem som ritar härnäst', () => {
  const html = tvHtml({})
  for (const text of ['▲ Lag 1', 'Ada, Cia', '● Lag 2', 'Bo, Dan', 'Bo ritar för ● Lag 2']) expect(html).toContain(text)
})

it('TV:n visar resultatet och hur många tomtepengar var och en får', () => {
  const html = tvHtml({ stage: 'finished', match: { ...match, scores: [3, 1], result: { winners: [0] } } })
  expect(html).toContain('▲ Lag 1 vinner')
  expect(html).toContain('150 tomtepengar var')
  expect(html).toContain('3 ord')
  expect(html).not.toContain('ritar för')
})

it('säger inget om en pott, och klarar en överhoppad match utan vinnare', () => {
  const html = tvHtml({ stage: 'finished', match: { ...match, result: { winners: [] } } })
  expect(html).toContain('Rita-gissa är slut')
  expect(html).not.toMatch(/pott|vinner/)
})

it('varje mobil visar vilket lag man är med i, och vinnarna vad de får', () => {
  expect(mobileHtml({})).toContain('Du är med i ▲ Lag 1')
  expect(mobileHtml({ drawer: true })).toContain('Du är med i ▲ Lag 1')
  const won = mobileHtml({ stage: 'finished', match: { ...match, mine: 0, result: { winners: [0] } } })
  expect(won).toContain('Ditt lag vann')
  expect(won).toContain('50 tomtepengar var')
  expect(mobileHtml({ stage: 'drawing' })).toContain('50 tomtepengar var')
  const lost = mobileHtml({ stage: 'finished', match: { ...match, mine: 1, result: { winners: [0] } } })
  expect(lost).toContain('▲ Lag 1 vann')
  expect(lost).not.toContain('Ditt lag vann')
})

// #511: lika på förstaplatsen ger ett utslag mellan just de lagen.
it('TV:n och mobilen säger att det är utslag och vilka lag som är med', () => {
  const playoff = { ...match, playoff: [0, 1] }
  const waiting = tvHtml({ stage: 'waiting', match: playoff })
  expect(waiting).toContain('Utslag mellan ▲ Lag 1 och ● Lag 2')
  expect(tvHtml({ stage: 'drawing', remaining: 30000, match: playoff })).toContain('Utslag · ')
  expect(mobileHtml({ match: { ...playoff, mine: 0 } })).toContain('Utslag mellan ▲ Lag 1 och ● Lag 2')
  expect(tvHtml({ stage: 'waiting', match })).not.toContain('Utslag')
})

// #507: Ångra och Börja om finns bland verktygen medan man ritar.
it('ritaren har Ångra och Börja om medan klockan går', () => {
  expect(mobile({})).toContain('aria-label="Ångra"')
  expect(mobile({})).toContain('aria-label="Börja om"')
  for (const stage of ['reading', 'finished']) expect(mobile({ stage })).not.toContain('Börja om')
})

// #509: samma ljudknapp som i julcharaderna, bara för den som ritar.
it('ritaren har ljudknappen med hörlurspåminnelsen när klippet finns', () => {
  const html = mobile({ clip: 'rita-vardag-2' })
  expect(html).toContain('aria-label="Läs upp"')
  expect(html).toContain('hörlurar')
  expect(mobile({})).not.toContain('Läs upp')
})

// #732: det pågående strecket ritas på TV:n.
it('TV:n ritar det pågående strecket utöver de färdiga', () => {
  const drawing = { stage: 'drawing' as const, strokes: [stroke], nr: 1, solved: 0 }
  expect(renderToStaticMarkup(<DrawingTv drawing={drawing} live={stroke} />).match(/<polyline/g)).toHaveLength(2)
  expect(renderToStaticMarkup(<DrawingTv drawing={drawing} />).match(/<polyline/g)).toHaveLength(1)
})

// #733: väntan visas med symbol och text.
it('TV:n säger att spelet väntar när ritaren är frånkopplad', () => {
  const html = renderToStaticMarkup(<DrawingTv drawing={{ stage: 'drawing', remaining: 90000, away: true, strokes: [], nr: 1, solved: 0 }} />)
  expect(html).toContain('⏳')
  expect(html).toContain('Väntar på att ritaren ansluter igen')
})

// #508: protest efter turen.
const finished = { stage: 'finished' as const, remaining: 10000, word: 'Katt', strokes: [], nr: 3, solved: 2 }

it('TV:n säger att det går att protestera och visar sedan Protest pågår, aldrig vem', () => {
  expect(tvHtml({ ...finished, protest: {} })).toContain('kan protestera')
  const voting = tvHtml({ ...finished, protest: { active: true, votesLeft: 2 } })
  expect(voting).toContain('Protest pågår')
  expect(voting).toContain('2 röster saknas')
})

it('de andra lagen får Protestera och kryssar sedan för orden', () => {
  expect(mobileHtml({ ...finished, protest: { can: true } })).toContain('>Protestera</button>')
  expect(mobileHtml({ ...finished, protest: {} })).not.toContain('Protestera')
  const voting = mobileHtml({ ...finished, protest: { active: true, votesLeft: 2, words: ['Gran', 'Haj'] } })
  expect(voting.match(/type="checkbox"/g)).toHaveLength(2)
  for (const text of ['Gran', 'Haj', '>Skicka</button>']) expect(voting).toContain(text)
  expect(mobileHtml({ ...finished, protest: { active: true, votesLeft: 2 } })).toContain('Protest pågår')
})

// #929: orden man röstar om går att få upplästa.
it('har en ljudknapp vid varje ord i protesten', () => {
  const html = mobileHtml({ ...finished, protest: { active: true, votesLeft: 2, words: ['Gran', 'Haj'], clips: ['rita-jul-1', 'rita-jul-2'] } })
  expect(html).toContain('aria-label="Lyssna på: Gran"')
  expect(html).toContain('aria-label="Lyssna på: Haj"')
})
