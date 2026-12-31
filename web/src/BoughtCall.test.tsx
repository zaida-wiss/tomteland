import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { BoughtCallView, CallShop } from './BoughtCall'

// #217: priset syns före köpet, man kan avstå, och för lågt saldo stoppar.
const active = { villager: 'N05', name: 'Pyret', clue: 'En provledtråd.', hello: 'samtal-hej-N05', clip: 'samtal-provledtrad' }
const view = (phase: 'declined' | 'ringing' | 'talking' | 'clue') => renderToStaticMarkup(
  <BoughtCallView call={active} phase={phase} onAnswer={() => {}} onHangUp={() => {}} />)

it('visar priset innan man har öppnat och stoppar vid för lågt saldo', () => {
  const rich = renderToStaticMarkup(<CallShop call={{ price: 50, coins: 70, open: true }} profiles={[]} buy={() => {}} buyMission={() => {}} />)
  expect(rich).toContain('Köp ett samtal · 50 tomtepengar')
  expect(rich).not.toContain('disabled')
  const poor = renderToStaticMarkup(<CallShop call={{ price: 50, coins: 20, open: true }} profiles={[]} buy={() => {}} buyMission={() => {}} />)
  expect(poor).toContain('disabled')
  // Ägaren 2026-12-28: saldot står bara högst upp, men det ska synas varför knapparna är gråa.
  expect(poor).toContain('Du har inte råd')
  expect(poor).not.toContain('Du har 20')
  expect(renderToStaticMarkup(<CallShop call={{ price: 50, coins: 70, open: false }} profiles={[]} buy={() => {}} buyMission={() => {}} />)).toBe('')
})

it('erbjuder ett uppdrag till samma pris, och för lågt saldo stoppar (#219)', () => {
  const shop = (coins: number, open = true) => renderToStaticMarkup(
    <CallShop call={{ price: 50, coins, open }} profiles={[]} buy={() => {}} buyMission={() => {}} />)
  expect(shop(70)).toContain('Köp ett uppdrag · 50 tomtepengar')
  expect(shop(70)).not.toContain('disabled')
  expect(shop(49).match(/disabled/g)).toHaveLength(2)
  expect(shop(70, false)).toBe('')
})

it('avvisar, ringer upp med bild, presenterar sig och ger sedan ledtråden', () => {
  expect(view('declined')).toContain('Jag är upptagen, kan jag ringa upp om en stund?')
  expect(view('ringing')).toContain('data-nisse="N05"')
  expect(view('ringing')).toContain('aria-label="Svara"')
  expect(view('talking')).toContain('Hej, det är Pyret')
  expect(view('talking')).not.toContain(active.clue)
  expect(view('clue')).toContain(active.clue)
})

// #1224: alla samtal går att höra igen med ljudknappen, och ingen Redo-knapp står i vägen.
it('har ljudknappen så fort man har svarat, utan Redo', () => {
  for (const phase of ['talking', 'clue'] as const) {
    expect(view(phase)).toContain('aria-label="Läs upp"')
    expect(view(phase)).not.toContain('Redo')
  }
  for (const phase of ['declined', 'ringing'] as const) expect(view(phase)).not.toContain('aria-label="Läs upp"')
})

// Ägaren 2026-12-28: längst ner i auktionsvyn finns Samtal och Uppdrag, med det fasta priset under.
it('på auktionen står namn och pris var för sig, och knapparna finns kvar gråa när man redan har köpt', () => {
  const shop = (coins: number, open = true) => renderToStaticMarkup(
    <CallShop auktion call={{ price: 50, coins, open }} profiles={[]} buy={() => {}} buyMission={() => {}} />)
  for (const name of ['Samtal', 'Uppdrag']) expect(shop(70)).toContain(`<span>${name}</span><span>50 tomtepengar</span>`)
  expect(shop(70)).toContain('aria-label="Köp ett samtal · 50 tomtepengar"')
  expect(shop(70)).not.toContain('disabled')
  expect(shop(20).match(/disabled/g)).toHaveLength(2)
  expect(shop(20)).toContain('Du har inte råd')
  expect(shop(20)).not.toContain('Du har 20')
  expect(shop(70, false).match(/disabled/g)).toHaveLength(2)
  expect(shop(70, false)).toContain('Du har redan köpt på den här platsen')
})

// Ägaren 2026-12-30 (#1325): efter ett samtal går det att köpa ett till, men inte ett uppdrag på samma plats.
it('efter ett samtal är Samtal tänd och Uppdrag grå med förklaring', () => {
  const html = renderToStaticMarkup(<CallShop call={{ price: 50, coins: 70, open: true, mission: false }} profiles={[]} buy={() => {}} buyMission={() => {}} />)
  expect(html.match(/disabled/g)).toHaveLength(1)
  expect(html).toMatch(/disabled=""[^>]*aria-label="Köp ett uppdrag/)
  expect(html).toContain('Uppdrag går inte att köpa efter ett samtal här.')
})

// Ägaren 2026-12-31 (#1349, #1364): utan nytt att ge säljs inget samtal, och texten säger varför.
it('utan ny ledtråd är Samtal grå med rätt förklaring och Uppdrag tänd', () => {
  for (const auktion of [false, true]) {
    const html = renderToStaticMarkup(<CallShop auktion={auktion} call={{ price: 50, coins: 70, open: false, none: true }} profiles={[]} buy={() => {}} buyMission={() => {}} />)
    expect(html.match(/disabled/g)).toHaveLength(1)
    expect(html).toMatch(/disabled=""[^>]*aria-label="Köp ett samtal/)
    expect(html).toContain('Nissarna har inget nytt att berätta.')
    expect(html).not.toContain('redan köpt')
  }
})

// Ägaren 2026-12-28 (#1117): ett köpt samtal ringer bara i detektivstugan.
it('säger att ett väntande samtal kommer i detektivstugan', () => {
  const html = renderToStaticMarkup(<CallShop call={{ price: 50, coins: 20, open: false, queued: true }} profiles={[]} buy={() => {}} buyMission={() => {}} />)
  expect(html).toContain('Samtalet är köpt och kommer i detektivstugan.')
  expect(html).not.toContain('<button')
})

it('på auktionen står knapparna kvar grå medan samtalet väntar på detektivstugan', () => {
  const html = renderToStaticMarkup(<CallShop auktion call={{ price: 50, coins: 20, open: false, queued: true }} profiles={[]} buy={() => {}} buyMission={() => {}} />)
  expect(html).toContain('Samtalet är köpt och kommer i detektivstugan.')
  expect(html.match(/disabled/g)).toHaveLength(2)
})

// #1148: allergin berättas när nissen presenterar sig, i samma ord som läses upp.
it('säger allergin efter hälsningen, och ingenting för den som inte har någon', () => {
  const html = renderToStaticMarkup(<BoughtCallView call={{ ...active, allergy: { text: 'Jag tål inte nötter.', clip: 'samtal-allergi-notter' } }}
    phase="talking" onAnswer={() => {}} onHangUp={() => {}} />)
  expect(html).toContain('Jag tål inte nötter.')
  expect(view('talking')).not.toContain('tål inte')
})

it('ber om hörlurar när nissen ringer, med ljudknapp (#1230)', () => {
  expect(view('ringing')).toContain('Ta på dig hörlurar eller sänk volymen')
  expect(view('ringing')).toContain('aria-label="Läs upp uppmaningen"')
  for (const phase of ['declined', 'talking', 'clue'] as const) expect(view(phase)).not.toContain('sänk volymen')
})
