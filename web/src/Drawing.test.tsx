import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { DrawingMobile, DrawingTv, strokeLimit } from './Drawing'

const stroke = { points: [[0.1, 0.1], [0.9, 0.9]] as [number, number][], color: 'svart', width: 7 }

// #503: ordet syns bara för ritaren på mobilen. TV:n visar det först när tiden är slut.
it('TV:n visar strecken men inte ordet medan turen pågår', () => {
  const html = renderToStaticMarkup(<DrawingTv drawing={{ stage: 'drawing', remaining: 90000, strokes: [stroke], nr: 1 }} />)
  expect(html).toContain('<polyline')
  expect(html).toContain('Ritar nu')
  expect(html).not.toContain('Ordet var')
})

it('TV:n visar ordet när tiden är slut', () => {
  const html = renderToStaticMarkup(<DrawingTv drawing={{ stage: 'finished', word: 'Katt', strokes: [stroke], nr: 1 }} />)
  expect(html).toContain('Ordet var')
  expect(html).toContain('Katt')
})

it('ritaren ser Redo före läsningen och ordet under hela turen', () => {
  const waiting = renderToStaticMarkup(<DrawingMobile drawing={{ stage: 'waiting', strokes: [], nr: 1, drawer: true }} ready={() => undefined} send={() => undefined} guess={() => undefined} skip={() => undefined} />)
  expect(waiting).toContain('>Redo</button>')
  expect(waiting).not.toContain('Katt')
  const drawing = renderToStaticMarkup(<DrawingMobile drawing={{ stage: 'drawing', remaining: 100000, strokes: [], nr: 1, drawer: true, word: 'Katt' }} ready={() => undefined} send={() => undefined} guess={() => undefined} skip={() => undefined} />)
  expect(drawing).toContain('Katt')
  expect(drawing).toContain('<svg')
})

it('andra på mobilen ser inte ordet och kan inte trycka på Redo', () => {
  const html = renderToStaticMarkup(<DrawingMobile drawing={{ stage: 'drawing', remaining: 100000, strokes: [stroke], nr: 1 }} ready={() => undefined} send={() => undefined} guess={() => undefined} skip={() => undefined} />)
  expect(html).not.toContain('>Redo</button>')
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

const none = () => undefined
const mobile = (extra: object) => renderToStaticMarkup(<DrawingMobile drawing={{ stage: 'drawing', strokes: [], nr: 2, drawer: true, word: 'Hund', id: 'vardag-2', ...extra }} ready={none} send={none} guess={none} skip={none} />)
const match = { turn: 2, turns: 6, drawer: 2, points: [50, 0, 100], correct: [1, 3], won: [80, 70] }
const names = ['Ada', 'Bo', 'Cia']
const tvHtml = (extra: object) => renderToStaticMarkup(<DrawingTv names={names} drawing={{ stage: 'waiting', strokes: [], nr: 1, match, ...extra }} />)
const guesser = (extra: object) => renderToStaticMarkup(<DrawingMobile drawing={{ stage: 'drawing', remaining: 90000, strokes: [], nr: 1, match, seat: 1, ...extra }} child ready={none} send={none} guess={none} skip={none} />)

// Ägaren 2026-12-27: orden får bilder, man gissar genom att trycka på bilden och det sker inte i lag.
it('gissaren ser bildkort att trycka på, med bilden när den finns och annars bara ordet', () => {
  const html = guesser({ cards: [{ id: 'jul-1', text: 'Tomte', clip: 'rita-jul-1', picture: true }, { id: 'jul-2', text: 'Luva', clip: 'rita-jul-2' }] })
  expect(html).toContain('aria-label="Tomte"')
  expect(html).toContain('/rita/jul-1.webp')
  expect(html).not.toContain('/rita/jul-2.webp')
  expect(html).toContain('aria-label="Lyssna på: Luva"')
})

it('ritaren ser bilden innan ritandet börjar', () => {
  for (const stage of ['reading', 'drawing']) expect(mobile({ stage, picture: true })).toContain('/rita/vardag-2.webp')
  expect(mobile({ stage: 'reading' })).not.toContain('/rita/')
})

// Ägaren 2026-12-27: först stor bild under ordet, sedan en miniatyr ovanför ritbrädan.
it('ritaren läser ordet med stor bild under, och får ritytan först när klockan går', () => {
  const reading = mobile({ stage: 'reading', picture: true })
  expect(reading.indexOf('data-testid="drawing-word"')).toBeLessThan(reading.indexOf('src="/rita/vardag-2.webp"'))
  expect(reading).not.toContain('drawing-board')
  const drawing = mobile({ picture: true })
  expect(drawing.indexOf('src="/rita/vardag-2.webp"')).toBeLessThan(drawing.indexOf('drawing-board'))
})

it('ritaren trycker inte på Rätt: gissningarna avgörs av bilderna', () => {
  expect(mobile({})).not.toContain('>Rätt</button>')
  expect(mobile({})).toContain('aria-label="Byt ord"')
  expect(mobile({ skipped: true })).not.toContain('Byt ord')
  for (const stage of ['reading', 'finished']) expect(mobile({ stage })).not.toContain('Byt ord')
})

it('den som gissat rätt får veta det', () => {
  expect(guesser({ solved: true })).toContain('Rätt!')
})

it('TV:n visar vems tur det är och omgången, aldrig några lag', () => {
  const html = tvHtml({})
  expect(html).toContain('Bo ritar')
  expect(html).toContain('Omgång 2 av 6')
  expect(html).not.toContain('Lag')
})

it('TV:n visar efter turen ordet, bilden och de som gissade rätt', () => {
  const html = tvHtml({ stage: 'finished', word: 'Katt', id: 'vardag-1', picture: true })
  for (const text of ['Ordet var', 'Katt', '/rita/vardag-1.webp', 'Ada', 'Cia', '+80', '+70']) expect(html).toContain(text)
  expect(tvHtml({ stage: 'finished', word: 'Katt', match: { ...match, correct: [] } })).toContain('Ingen gissade rätt')
})

// #1201: poängen beror på ordningen.
it('mobilen säger vad den egna rätta gissningen gav', () => {
  expect(guesser({ solved: true, seat: 3 })).toContain('Rätt! +70 poäng.')
})

it('när spelet är slut visar TV:n det och mobilen det egna', () => {
  const done = { ...match, payouts: [100, 100, 100] }
  expect(tvHtml({ stage: 'finished', word: 'Katt', match: done })).toContain('Rita-gissa är slut')
  const own = guesser({ stage: 'finished', match: done })
  expect(own).toContain('100 tomtepengar')
  expect(own).toContain('Titta på TV:n')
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
  const drawing = { stage: 'drawing' as const, strokes: [stroke], nr: 1 }
  expect(renderToStaticMarkup(<DrawingTv drawing={drawing} live={stroke} />).match(/<polyline/g)).toHaveLength(2)
  expect(renderToStaticMarkup(<DrawingTv drawing={drawing} />).match(/<polyline/g)).toHaveLength(1)
})

// #733: väntan visas med symbol och text.
it('TV:n säger att spelet väntar när ritaren är frånkopplad', () => {
  const html = renderToStaticMarkup(<DrawingTv drawing={{ stage: 'drawing', remaining: 90000, away: true, strokes: [], nr: 1 }} />)
  expect(html).toContain('⏳')
  expect(html).toContain('Väntar på att ritaren ansluter igen')
})

// Fler än tio spelare: lagen ritar samtidigt och TV:n visar alla teckningarna.
it('TV:n visar varje lags teckning för sig, med form och nummer så att färg inte behövs', () => {
  const board = (team: number, drawer: number) => ({ team, drawer, stage: 'drawing' as const, remaining: 90000, strokes: [stroke], nr: 1, correct: [], won: [] })
  const html = renderToStaticMarkup(<DrawingTv names={names} drawing={{ stage: 'drawing', strokes: [], nr: 1, match, boards: [board(0, 1), board(1, 2)] }} />)
  expect(html.match(/<svg/g)).toHaveLength(2)
  for (const text of ['▲ Lag 1', '● Lag 2', 'Ada ritar', 'Bo ritar']) expect(html).toContain(text)
})

it('mobilen säger vilket lag man är med i när det finns lag', () => {
  expect(guesser({ match: { ...match, team: 1, teams: [[1], [2, 3]] } })).toContain('● Lag 2')
  expect(guesser({})).not.toContain('Lag')
})

// Ägaren 2026-12-28: man ska kunna skrolla bland alla färger som finns med i bilderna.
it('ritaren har alla färger i en egen rad, med namn och svart förvald', () => {
  const html = mobile({})
  const row = html.slice(html.indexOf('class="drawing-colors"'))
  for (const name of ['svart', 'rött', 'orange', 'gult', 'ljusgrönt', 'grönt', 'ljusblått', 'blått', 'lila', 'rosa', 'brunt', 'ljusbrunt', 'beige', 'grått', 'vitt']) {
    expect(row).toContain(`aria-label="${name}"`)
  }
  expect(html).toMatch(/aria-label="svart" aria-pressed="true"/)
})

// #1194: ljudknappen på gissarens bildkort finns bara för den som spelar som barn.
it('bara barnet har ljudknapp på gissarens kort', () => {
  const cards = [{ id: 'vardag-1', text: 'Katt', clip: 'rita-vardag-1' }]
  const shown = (child: boolean) => renderToStaticMarkup(<DrawingMobile child={child} drawing={{ stage: 'drawing', strokes: [], nr: 1, cards }} ready={none} send={none} guess={none} skip={none} />)
  expect(shown(true)).toContain('aria-label="Lyssna på: Katt"')
  expect(shown(false)).toContain('aria-label="Katt"')
  expect(shown(false)).not.toContain('Lyssna på')
})
