import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { Icon } from './Icon'
import { SorteringskampenMobil, SorteringskampenTv } from './Sorteringskampen'

type Sorting = NonNullable<GameView['sorting']>
const names = ['Kanel', 'Snöa', 'Gran']
const mobile = (sorting: Sorting) => renderToStaticMarkup(<SorteringskampenMobil sorting={sorting} begin={() => {}} stop={() => {}} />)
const tv = (sorting: Sorting) => renderToStaticMarkup(<SorteringskampenTv sorting={sorting} names={names} />)

it('TV:n visar instruktionerna under förberedelsen och ber alla att göra sig redo', () => {
  const html = tv({ stage: 'preparation', remaining: 60000, times: [{ seat: 1 }, { seat: 2 }, { seat: 3 }] })
  expect(html).toContain('Flytta två bollar samtidigt, en i varje hand')
  expect(html).toContain('Byt inte hand på samma boll')
  expect(html).toContain('Du får korsa armarna')
  expect(html).toContain('Om bara en boll återstår')
  expect(html).toContain('Snabbast korrekt genomförda byte vinner')
})

it('TV:n räknar ner till start', () => {
  const html = tv({ stage: 'countdown', remaining: 10000, times: [{ seat: 1 }, { seat: 2 }, { seat: 3 }] })
  expect(html).toMatch(/role="timer"[^>]*>10</)
})

it('TV:n visar allas tider i ordning, och den som inte blev klar står som ”Inte klar”', () => {
  const html = tv({ stage: 'done', clock: 600000, times: [{ seat: 1, missed: true }, { seat: 2, stopped: true, ms: 29400 }, { seat: 3, stopped: true, ms: 41000 }] })
  expect(html).toMatch(/Snöa.*0:29,4.*Gran.*0:41,0/)
  expect(html).toMatch(/Kanel.*Inte klar/)
})

it('TV:n visar den pågående klockan för alla som ännu inte har stoppat', () => {
  const html = tv({ stage: 'running', clock: 12300, times: [{ seat: 1 }, { seat: 2, stopped: true, ms: 9000 }, { seat: 3 }] })
  expect(html).toContain('0:12,3')
  expect(html).toMatch(/Kanel.*pågår/)
  expect(html).toMatch(/Gran.*pågår/)
})

it('mobilen har en enda Stopp-knapp medan den egna tiden går', () => {
  const html = mobile({ stage: 'running', times: undefined, me: { stopped: false, ms: 5200 } })
  expect(html.match(/<button/g)).toHaveLength(1)
  expect(html).toContain('</svg>Stopp</button>')
  expect(html).toContain('0:05,2')
})

it('knappen går inte att trycka på under förberedelse och nedräkning, och mobilen visar inga siffror', () => {
  for (const stage of ['preparation', 'countdown'] as const) {
    const html = mobile({ stage, remaining: 7000, me: { stopped: false } })
    expect(html).toContain('disabled')
    expect(html).not.toMatch(/7/)
  }
})

it('den som har stoppat ser sin egen tid och ingen knapp', () => {
  const html = mobile({ stage: 'running', me: { stopped: true, ms: 41000 } })
  expect(html).toContain('0:41,0')
  expect(html).not.toContain('<button')
})

it('den som inte blev klar får ett besked utan tid och utan knapp', () => {
  const html = mobile({ stage: 'done', me: { stopped: false, missed: true } })
  expect(html).toContain('Inte klar')
  expect(html).not.toContain('<button')
  expect(html).not.toMatch(/\d:\d\d/)
})

it('den som inte är med tittar på TV:n', () => {
  const html = mobile({ stage: 'running' })
  expect(html).toContain('Titta på TV:n')
  expect(html).not.toContain('<button')
})

it('TV:n har en liten stoppsymbol bara för den vars tid går', () => {
  const html = renderToStaticMarkup(<SorteringskampenTv names={names} stop={() => {}}
    sorting={{ stage: 'running', clock: 5000, times: [{ seat: 1 }, { seat: 2, stopped: true, ms: 4000 }, { seat: 3 }] }} />)
  expect(html.match(/<button/g)).toHaveLength(2)
  expect(html).toContain('aria-label="Stoppa tiden för Kanel"')
  expect(html).toContain('aria-label="Stoppa tiden för Gran"')
  expect(tv({ stage: 'done', clock: 5000, times: [{ seat: 1, missed: true }] })).not.toContain('<button')
})

it('den färdiga listan har ingen klocka, och stoppsymbolen ser inte ut som ”Avsluta spelet”', () => {
  expect(tv({ stage: 'done', times: [{ seat: 1, stopped: true, ms: 9000 }] })).not.toContain('Klockan')
  const html = renderToStaticMarkup(<SorteringskampenTv names={names} stop={() => {}} sorting={{ stage: 'running', times: [{ seat: 1 }] }} />)
  expect(html).not.toContain(renderToStaticMarkup(<Icon name="stop" />))
})

// #520: materiallistan och instruktionerna på TV:n.
it('TV:n säger hur mycket material som behövs för dem som tävlar samtidigt', () => {
  const html = tv({ stage: 'preparation', remaining: 60000, materials: { bowls: 8 }, size: 4 })
  expect(html).toContain('Ni behöver 8 skålar')
  expect(html).toContain('två olika sorter')
})

it('TV:n kan läsa upp instruktionen igen, och texten finns kvar', () => {
  const html = tv({ stage: 'preparation', remaining: 60000, materials: { bowls: 4 }, size: 2 })
  expect(html).toContain('aria-label="Läs upp"')
  expect(html).toContain('Flytta två bollar samtidigt, en i varje hand')
})

// #521: startordningen och valet av gruppstorlek syns och kan ändras på TV:n före start.
it('TV:n visar startordningen med knappar för att flytta den som väntar', () => {
  const html = renderToStaticMarkup(<SorteringskampenTv sorting={{ stage: 'preparation', remaining: 60000, size: 2, materials: { bowls: 4 }, order: [3, 1, 2] }} names={names} arrange={{ size: () => {}, move: () => {} }} />)
  expect(html).toContain('Startordning')
  expect(html).toContain('Flytta Gran ner')
  expect(html).toContain('Flytta Snöa upp')
})

it('TV:n visar vilken omgång det är när fler än en omgång återstår', () => {
  const html = tv({ stage: 'preparation', remaining: 60000, size: 2, round: 2, rounds: 3, materials: { bowls: 4 }, order: [3, 1] })
  expect(html).toContain('Omgång 2 av 3')
})

// #519: tomtepengar syns när spelet är klart.
it('TV:n visar tomtepengarna för dem som blev klara', () => {
  const html = tv({ stage: 'done', times: [{ seat: 2, stopped: true, ms: 29000, amount: 150 }, { seat: 1, missed: true, amount: 0 }] })
  expect(html).toMatch(/Snöa.*<td>\+150<\/td>/)
})

// #520: bilder med kort text, och de två sorterna skiljs åt av formen.
it('TV:n visar reglerna som bilder med kort text', () => {
  const html = tv({ stage: 'preparation', remaining: 60000, materials: { bowls: 4 }, size: 2 })
  const rules = html.match(/<ul[^>]*aria-label="Så gör ni".*?<\/ul>/)?.[0] ?? ''
  expect(rules.match(/<svg/g)).toHaveLength(4)
  expect(rules.match(/<figcaption/g)).toHaveLength(4)
  expect(rules).toContain('<circle')
  expect(rules).toContain('<rect')
})

// #521: valet av gruppstorlek syns på alla mobiler.
it('varje mobil visar hur man tävlar, även den som väntar', () => {
  expect(mobile({ stage: 'preparation', size: 3, me: { stopped: false } })).toContain('Alla tävlar samtidigt')
  expect(mobile({ stage: 'preparation', size: 1, round: 1, rounds: 3 })).toContain('En i taget')
  expect(mobile({ stage: 'countdown', size: 2, round: 1, rounds: 2 })).toContain('2 tävlar åt gången')
})

// #522: omstarten börjar med en diskret symbol och kräver en bekräftelse.
it('TV:n kan låta den som tävlar börja om, först efter ett val till', () => {
  const html = renderToStaticMarkup(<SorteringskampenTv names={names} redo={() => {}} sorting={{ stage: 'running', times: [{ seat: 1 }, { seat: 2, stopped: true, ms: 4000 }] }} />)
  expect(html).toContain('aria-label="Låt Kanel börja om"')
  expect(html).toContain('aria-label="Låt Snöa börja om"')
  expect(html).not.toContain('Ja, börja om')
})
