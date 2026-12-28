import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { GissaTidenMobil, GissaTidenTv } from './GissaTiden'

type Timing = NonNullable<GameView['timing']>
const names = ['Kanel', 'Snöa', 'Gran']
const mobile = (timing: Timing) => renderToStaticMarkup(<GissaTidenMobil timing={timing} stop={() => {}} redo={() => {}} />)
const tv = (timing: Timing) => renderToStaticMarkup(<GissaTidenTv timing={timing} names={names} />)

it('TV:n räknar ner och ber alla vända mobilen', () => {
  const html = tv({ stage: 'countdown', countdown: 10000, stopped: [] })
  expect(html).toMatch(/role="timer"[^>]*>10</)
  expect(html).toContain('Vänd mobilen med baksidan uppåt')
})

it('TV:n visar namnen i stoppordning, utan klocka', () => {
  const html = tv({ stage: 'running', stopped: [3, 1] })
  expect(html).toMatch(/Gran.*Kanel/)
  expect(html).not.toContain('Snöa')
  expect(html).not.toContain('timer')
  expect(html).not.toMatch(/\d:\d\d|sekund/)
})

it('mobilen har en enda knapp medan klockan går, och ingen när man har stoppat', () => {
  const html = mobile({ stage: 'running', stopped: [], me: { stopped: false } })
  expect(html.match(/<button/g)).toHaveLength(1)
  expect(html).toContain('>Stopp</button>')
  expect(html).not.toContain('timer')
  expect(mobile({ stage: 'running', stopped: [1], me: { stopped: true } })).not.toContain('<button')
})

it('knappen går inte att trycka på under nedräkningen, och mobilen visar inga siffror', () => {
  const html = mobile({ stage: 'countdown', countdown: 7000, stopped: [], me: { stopped: false } })
  expect(html).toContain('disabled')
  expect(html).not.toMatch(/7/)
})

it('den som stoppades automatiskt får ett snällt besked, ingen annan', () => {
  const late = mobile({ stage: 'done', stopped: [1, 2], me: { stopped: true, late: true } })
  expect(late).toContain('Oj, gränsen är passerad! Det här med tidsuppfattning kanske inte är din starkaste sida.')
  // Bara ljudsymbolen (#929), ingen knapp att spela med.
  expect(late).not.toMatch(/<button(?![^>]*aria-label="Läs upp")/)
  expect(mobile({ stage: 'done', stopped: [1, 2], me: { stopped: true } })).not.toContain('gränsen')
})

it('den som inte är med tittar på TV:n', () => {
  const html = mobile({ stage: 'running', stopped: [] })
  expect(html).toContain('Titta på TV:n')
  expect(html).not.toContain('<button')
})

// Utfallet (#515): tiderna först, sedan vinnaren, sedan platserna och tomtepengarna.
it('när alla har stoppat visar TV:n tiderna i stoppordning, utan vinnare och tomtepengar', () => {
  const html = tv({ stage: 'done', stopped: [3, 1], reveal: { step: 0, next: 5000, results: [{ seat: 3, time: 89000, place: 2, amount: 40 }, { seat: 1, time: 129000, place: 1, amount: 60 }] } })
  expect(html).toMatch(/Gran.*1:29,0.*Kanel.*2:09,0/)
  expect(html).not.toContain('Vinnare')
  expect(html).not.toContain('tomtepeng')
})

it('vinnaren markeras med guld, symbolen ♛ och texten Vinnare, inte bara med färg', () => {
  const html = tv({ stage: 'done', stopped: [3, 1], reveal: { step: 1, next: 5000, results: [{ seat: 3, time: 89000, place: 2, amount: 40 }, { seat: 1, time: 129000, place: 1, amount: 60, winner: true }] } })
  expect(html).toMatch(/Kanel.*♛.*Vinnare/)
  expect(html).not.toContain('tomtepeng')
})

it('den som delar första plats markeras med samma ♛ och guld, men kallas inte vinnare', () => {
  const html = tv({ stage: 'done', stopped: [1, 3, 2], reveal: { step: 1, next: 5000, results: [
    { seat: 1, time: 110000, place: 1, amount: 50, winner: true, shared: true },
    { seat: 3, time: 110000, place: 1, amount: 50, winner: true, shared: true },
    { seat: 2, time: 130000, place: 1, amount: 50, winner: true, shared: true }] } })
  expect(html.match(/♛/g)).toHaveLength(3)
  expect(html.match(/Delad plats 1/g)).toHaveLength(3)
  expect(html).not.toContain('Vinnare')
})

it('den som delar en lägre plats får samma symbol och text, men ingen vinnarmarkering', () => {
  const html = tv({ stage: 'done', stopped: [2, 1, 3], reveal: { step: 1, next: 5000, results: [
    { seat: 1, time: 100000, place: 2, amount: 37, shared: true },
    { seat: 2, time: 110000, place: 1, amount: 76, winner: true },
    { seat: 3, time: 140000, place: 2, amount: 37, shared: true }] } })
  expect(html.match(/♛/g)).toHaveLength(3)
  expect(html).toMatch(/Kanel.*♛.*Delad plats 2/)
  expect(html).toMatch(/Snöa.*♛.*Vinnare/)
})

it('i sista steget sorteras listan efter plats och visar tomtepengarna', () => {
  const html = tv({ stage: 'done', stopped: [3, 1], reveal: { step: 2, results: [
    { seat: 1, time: 129000, place: 1, amount: 60, winner: true }, { seat: 3, time: 89000, place: 2, amount: 40 }] } })
  expect(html).toMatch(/Kanel.*60 tomtepeng.*Gran.*40 tomtepeng/)
  expect(html).not.toMatch(/Gran.*Kanel/)
})

it('i sista steget visas platserna i ordning efter plats, även när stoppordningen var annan', () => {
  const html = tv({ stage: 'done', stopped: [3, 1], reveal: { step: 2, results: [
    { seat: 3, time: 89000, place: 2, amount: 40 }, { seat: 1, time: 129000, place: 1, amount: 60, winner: true }] } })
  expect(html).toMatch(/Kanel.*Gran/)
})

it('i omspelet säger TV:n vad det är, och vilka som spelar', () => {
  const html = tv({ stage: 'countdown', countdown: 10000, stopped: [], replay: true })
  expect(html).toContain('Omspel: de delade ettorna spelar igen. En chans var.')
  expect(tv({ stage: 'countdown', countdown: 10000, stopped: [] })).not.toContain('Omspel')
})

// Mellansteget visas även när omspelet följer (beslut 2026-12-25, #633): tiderna och platserna står kvar under nedräkningen.
it('i omspelet visas mellansteget med de delade ettorna markerade, tillsammans med nedräkningen', () => {
  const html = tv({ stage: 'countdown', countdown: 20000, stopped: [], replay: true, reveal: { step: 0, next: 5000, results: [
    { seat: 1, time: 110000, place: 1, amount: 50, winner: true, shared: true },
    { seat: 3, time: 110000, place: 1, amount: 50, winner: true, shared: true },
    { seat: 2, time: 130000, place: 1, amount: 50, winner: true, shared: true }] } })
  expect(html).toMatch(/role="timer"[^>]*>20</)
  expect(html).toContain('Omspel: de delade ettorna spelar igen. En chans var.')
  expect(html).toMatch(/Kanel.*1:50,0/)
  expect(html).toMatch(/Gran.*2:10,0/)
})

// Omspelet väntar på Redo efter mellansteget (beslut 2026-12-25, #633). Bara de delade ettorna har knappen, och bara när den är öppen.
it('under väntan på Redo säger TV:n vad som händer, och bara den delade ettan som kan trycka har knappen', () => {
  const timing: Timing = { stage: 'ready', stopped: [], replay: true, redo: { missing: [1, 3, 2], open: true }, reveal: { step: 2, results: [
    { seat: 1, time: 110000, place: 1, amount: 50, winner: true, shared: true }] } }
  expect(tv(timing)).toContain('Väntar på Redo från de delade ettorna.')
  expect(mobile({ ...timing, me: { stopped: false, redo: true } })).toContain('>Redo</button>')
  expect(mobile({ ...timing, me: { stopped: false } })).not.toContain('<button')
  expect(mobile({ ...timing, me: { stopped: false } })).toContain('Titta på TV:n.')
})

// Beslut 2026-12-25 (#633, #812): vinnaren visas stort på TV:n med avståndet från 2 minuter.
const stor = (html: string) => html.match(/<div class="gissatiden-storvinnare"[^>]*>(.*?)<\/div>/)?.[1] ?? ''

it('vinnaren visas stort med avståndet från 2 minuter, före och efter sorteringen', () => {
  for (const step of [1, 2] as const) {
    const big = stor(tv({ stage: 'done', stopped: [3, 1], reveal: { step, results: [
      { seat: 3, time: 89000, place: 2, amount: 40 }, { seat: 1, time: 123200, place: 1, amount: 60, winner: true }] } }))
    expect(big).toContain('Kanel')
    expect(big).toContain('3,2 sekunder från 2 minuter')
    expect(big).not.toContain('Gran')
  }
})

it('delade vinnare visas båda stort, även under 2 minuter', () => {
  const big = stor(tv({ stage: 'done', stopped: [1, 3], reveal: { step: 1, results: [
    { seat: 1, time: 118500, place: 1, amount: 50, winner: true, shared: true },
    { seat: 3, time: 121500, place: 1, amount: 50, winner: true, shared: true }] } }))
  expect(big.match(/1,5 sekunder från 2 minuter/g)).toHaveLength(2)
  expect(big).toMatch(/Kanel.*Gran/)
})

it('exakt 2 minuter sägs så, och ingen visas stort innan vinnaren avslöjas', () => {
  const results = [{ seat: 1, time: 120000, place: 1, amount: 60, winner: true as const }]
  expect(stor(tv({ stage: 'done', stopped: [1], reveal: { step: 1, results } }))).toContain('Exakt 2 minuter')
  expect(tv({ stage: 'done', stopped: [1], reveal: { step: 0, next: 5000, results } })).not.toContain('gissatiden-storvinnare')
})

// Utslaget i finalen (#852) spelas kortare, och delar inga tomtepengar.
it('i finalens utslag säger TV:n 30 sekunder och att det är ett utslag', () => {
  const html = tv({ stage: 'countdown', countdown: 10000, stopped: [], replay: true, utslag: true })
  expect(html).toContain('Utslag: de som ligger lika spelar.')
  expect(html).toContain('30 sekunder har gått')
  expect(html).not.toContain('två minuter')
  expect(html).not.toContain('Omspel')
  expect(tv({ stage: 'ready', stopped: [], replay: true, utslag: true })).toContain('Utslag: de som ligger lika spelar.')
})

it('utslagets mellansteg mäter avståndet från 30 sekunder och visar inga tomtepengar', () => {
  const html = tv({ stage: 'ready', stopped: [], replay: true, utslag: true, reveal: { step: 2, results: [
    { seat: 1, time: 29000, place: 1, amount: 0, winner: true, shared: true }] } })
  expect(html).toContain('1 sekund från 30 sekunder')
  expect(html).not.toContain('tomtepeng')
})

// #929: instruktionen på TV:n och beskedet på mobilen går att få upplästa.
it('har en ljudknapp vid instruktionen och vid beskedet om att gränsen är passerad', () => {
  for (const stage of ['countdown', 'running'] as const) expect(tv({ stage, countdown: 1000, stopped: [] })).toContain('aria-label="Läs upp"')
  expect(mobile({ stage: 'running', stopped: [], me: { stopped: true, late: true } })).toContain('aria-label="Läs upp"')
})

// Sex omgångar (#1011).
it('TV:n säger vilken omgång det är, och mellan omgångarna visas tiderna utan vinnare', () => {
  expect(tv({ stage: 'countdown', countdown: 10000, round: 2, rounds: 6, stopped: [] })).toContain('Omgång 2 av 6')
  const html = tv({ stage: 'ready', round: 3, rounds: 6, stopped: [], redo: { missing: [1], open: true }, reveal: { step: 0, results: [{ seat: 1, time: 110000 }] } })
  expect(html).toContain('Omgång 2 av 6 är klar. Tryck på Redo för omgång 3.')
  expect(html).toMatch(/Kanel.*1:50,0/)
  expect(html).not.toMatch(/Vinnare|♛|tomtepeng|delade ettorna/)
})

it('den som passerat gränsen mellan två omgångar får beskedet och kan trycka Redo', () => {
  const html = mobile({ stage: 'ready', round: 2, rounds: 6, stopped: [], redo: { missing: [1], open: true }, me: { stopped: false, late: true, redo: true } })
  expect(html).toContain('gränsen är passerad')
  expect(html).toContain('>Redo</button>')
})

it('efter sista omgången visas den sammanlagda avvikelsen för vinnaren och i den sorterade listan', () => {
  const html = tv({ stage: 'done', round: 6, rounds: 6, stopped: [3, 1], reveal: { step: 2, results: [
    { seat: 3, time: 89000, place: 2, amount: 40, total: 60000 }, { seat: 1, time: 129000, place: 1, amount: 60, total: 6500, winner: true }] } })
  expect(stor(html)).toContain('6,5 sekunder fel sammanlagt')
  expect(html).toMatch(/Gran.*60 s fel/)
})
