import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { GissaTidenMobil } from './GissaTiden'
import { SorteringskampenMobil } from './Sorteringskampen'
import { BokstavsgrotenMobil } from './Bokstavsgroten'
import { SakerPaDetMobil } from './SakerPaDet'
import { DrawingMobile } from './Drawing'

// #834, väntevyn (ägaren 2026-12-26): en bekräftelse på att svaret är skickat och vad man väntar på. Ingen knapp.
const none = () => undefined
const vantar = (html: string, skickat: string) => {
  expect(html).toContain('class="vantevy"')
  expect(html).toContain(skickat)
  // #986, ägaren 2026-12-27: efter svaret hänvisar mobilen till TV:n.
  expect(html).toContain('Titta på TV:n')
  expect(html).not.toContain('Väntar på de andra')
  expect(html).toContain(skickat === 'Du avstod' ? skickat : 'Ditt svar är inskickat')
  expect(html).not.toContain('<button')
}

it('Gissa tiden: den som har stoppat väntar, tills spelet är klart', () => {
  const timing = { stage: 'running' as const, stopped: [1], me: { stopped: true } }
  vantar(renderToStaticMarkup(<GissaTidenMobil timing={timing} begin={none} stop={none} redo={none} />), 'Du har stoppat')
  expect(renderToStaticMarkup(<GissaTidenMobil timing={{ ...timing, stage: 'done' }} begin={none} stop={none} redo={none} />)).not.toContain('class="vantevy"')
})

it('Sorteringskampen: den egna tiden bekräftas och man väntar', () => {
  vantar(renderToStaticMarkup(<SorteringskampenMobil sorting={{ stage: 'running', me: { stopped: true, ms: 41000 } }} begin={none} stop={none} />), 'Du har stoppat på 0:41,0')
})

it('Bokstavsgröten: den som är klar väntar på de andra', () => {
  vantar(renderToStaticMarkup(<BokstavsgrotenMobil letters={{ finished: false, remaining: 1000, scores: [], me: { solved: ['jul'], tiles: [], groups: [], placed: [] } }} move={none} skip={none} />), 'Du har löst 1 ord')
})

it('Säker på det?: satsningen eller avståendet bekräftas', () => {
  const bet = (me: { balance: number, may: boolean, stake?: { pick: 'yes', amount: number }, passed?: true }) =>
    renderToStaticMarkup(<SakerPaDetMobil bet={{ stage: 'betting', actor: 1, mine: false, me }} begin={none} stop={none} missed={none} wager={none} />)
  vantar(bet({ balance: 40, may: false, stake: { pick: 'yes', amount: 10 } }), 'Du har satsat 10 tomtepengar')
  vantar(bet({ balance: 50, may: false, passed: true }), 'Du avstod')
})

// Bara knappen till nästa steg har tydlig kant.
it('Satsa och Rita-gissas huvudknappar är nästa-knappar', () => {
  const wager = renderToStaticMarkup(<SakerPaDetMobil bet={{ stage: 'betting', actor: 1, mine: false, me: { balance: 40, may: true } }} begin={none} stop={none} missed={none} wager={none} />)
  expect(wager).toMatch(/class="saker-satsa-knapp nasta"/)
  const redo = renderToStaticMarkup(<DrawingMobile drawing={{ stage: 'waiting', strokes: [], nr: 1, drawer: true }} ready={none} send={none} guess={none} skip={none} />)
  expect(redo).toMatch(/class="ready-call nasta"/)
})
