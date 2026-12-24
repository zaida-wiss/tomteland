import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { narrationManuscript } from '../../server/src/narration'
import { SorteringskampenMobil, SorteringskampenTv } from './Sorteringskampen'

// Ballongtävlingen (#525, #526): Sorteringskampens tidtagning med eget namn, material och instruktioner.
type Sorting = NonNullable<GameView['sorting']>
const preparation: Sorting = { kind: 'balloons', stage: 'preparation', remaining: 60000, times: [{ seat: 1 }, { seat: 2 }, { seat: 3 }, { seat: 4 }] }
const tv = (sorting: Sorting) => renderToStaticMarkup(<SorteringskampenTv sorting={sorting} />)
const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')

it('fyra deltagare ger 4 ballonger och 20 muggar i materiallistan', () => {
  expect(text(tv(preparation))).toContain('4 ballonger och 20 muggar')
})

it('TV:n visar namnet, bilder och hur man gör, och ingenting om skålar och bollar', () => {
  const html = tv(preparation)
  expect(html).toContain('<h2>Ballongtävlingen</h2>')
  expect(html).not.toContain('skålarna')
  expect(text(html)).toContain('Flytta muggen med ballongen')
  expect(text(html)).toContain('Tappar du en mugg fortsätter du där den hamnade')
  expect(html.match(/<svg[^>]*class="ballong-bild"/g)).toHaveLength(2)
})

it('TV:n berättar om banan, lättare regler för barnen och säkerheten', () => {
  const visible = text(tv(preparation))
  expect(visible).toContain('Spelansvarig bestämmer banan. Den ska vara lika för alla')
  expect(visible).toContain('lättare regler för barnen, till exempel hälften av muggarna')
  expect(visible).toContain('Var och en har sin egen ballong')
  expect(visible).toContain('Barn under 8 år ska ha en vuxen bredvid sig')
  expect(visible).toContain('kvävas')
  expect(visible).toContain('Plocka bort trasiga ballonger direkt')
})

it('en ljudknapp läser upp samma text som står på TV:n', () => {
  const html = tv(preparation)
  expect(html).toContain('aria-label="Läs upp"')
  expect(html).not.toContain('hörlurar')
  const spoken = narrationManuscript()['berattare-ballong']
  for (const sentence of spoken.split(/(?<=\.) /)) expect(text(html)).toContain(sentence)
})

it('efter förberedelsen syns inga instruktioner, och mobilen har bara Stopp', () => {
  const running: Sorting = { kind: 'balloons', stage: 'running', clock: 0, times: [{ seat: 1 }] }
  expect(tv(running)).toContain('<h2>Ballongtävlingen</h2>')
  expect(tv(running)).not.toContain('muggar')
  const mobile = renderToStaticMarkup(<SorteringskampenMobil sorting={{ kind: 'balloons', stage: 'running', me: { stopped: false, ms: 0 } }} stop={() => {}} />)
  expect(mobile.match(/<button/g)).toHaveLength(1)
})
