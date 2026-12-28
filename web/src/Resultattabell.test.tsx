import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { ReactElement } from 'react'
import { BokstavsgrotenTv } from './Bokstavsgroten'
import { CharadeChoices } from './CharadeChoices'
import { DrawingTv } from './Drawing'
import { ParcelTv } from './Parcel'
import { GissaTidenTv } from './GissaTiden'
import { Utfall } from './Reaktionsfoto'
import { Resultat } from './Resultat'
import { Plats, Resultattabell } from './Resultattabell'
import { placeNames, scenes } from './scenes'
import { SakerPaDetTv } from './SakerPaDet'
import { SkridskoTv } from './skridsko/Skridsko'
import { LoppTv } from './lopp/Lopp'
import { SorteringskampenTv } from './Sorteringskampen'

// Skärmlåset kräver en webbläsare.
vi.mock('./awake', () => ({ keepAwake: () => () => {} }))

// #1101, ägaren 2026-12-28: ”Resultattabellen skall se likadan ut på alla minispel”.
const names = ['Kanel', 'Snöa']
const shared = <Resultat tv names={names} result={{ rows: [{ seat: 1, earned: 10, total: 90 }, { seat: 2, earned: 30, total: 30 }] }} />
const sorting = <SorteringskampenTv names={names} sorting={{ stage: 'done', times: [{ seat: 2, stopped: true, ms: 29000, amount: 150 }, { seat: 1, missed: true, amount: 0 }] }} />

// En rad för varje minispels fil i docs/specs/minispel/. Ett nytt minispel fäller testet tills dess resultat finns här.
const RESULTAT: Record<string, ReactElement> = {
  // Would you rather, julcharader och paketet har bara den gemensamma resultatlistan.
  'would-you-rather': shared,
  julcharader: shared,
  paketet: shared,
  'ska-vi-sla-vad': <SakerPaDetTv names={names} bet={{ stage: 'result', actor: 1, cleared: true, reward: 50, wagers: [{ seat: 2, pick: 'yes', amount: 10, won: true }] }} />,
  bokstavsgroten: <BokstavsgrotenTv names={names} letters={{ remaining: 0, finished: true, scores: [{ seat: 2, solved: 3, place: 1, amount: 60 }] }} />,
  sorteringskampen: sorting,
  ballongtavling: <SorteringskampenTv names={names} sorting={{ kind: 'balloons', stage: 'done', times: [{ seat: 2, stopped: true, ms: 29000, amount: 0 }] }} />,
  tvaminuterskanslan: <GissaTidenTv names={names} timing={{ stage: 'done', stopped: [1], reveal: { step: 2, results: [{ seat: 1, time: 120000, place: 1, amount: 60, winner: true }] } }} />,
  reaktionsfoto: <Utfall names={names} results={[{ seat: 2, votes: 7, place: 1, amount: 60 }]} />,
  'rita-gissa': <DrawingTv names={names} drawing={{ stage: 'finished', word: 'Katt', strokes: [], nr: 1, match: { turn: 1, turns: 6, drawer: 1, correct: [2], won: [80], points: [0, 80] } }} />,
  skridskolopp: <LoppTv names={names} profiles={[]} race={{ stage: 'done', round: 1, rounds: 1, length: 100, tau: 1200, drift: .0004, remaining: 0, racers: [], results: [{ seat: 2, place: 1, ms: 21000, amount: 60 }] }} />,
  skridskoakning: <SkridskoTv names={names} profiles={[]} skating={{ stage: 'done', round: 1, rounds: 1, length: 100, glide: 0, remaining: 0, track: [], racers: [], results: [{ seat: 2, place: 1, ms: 41000, amount: 60 }] }} />
}

const columns = (html: string) => [...html.matchAll(/<th scope="col">(.*?)<\/th>/g)].map(match => match[1]!.replace(/<[^>]*>/g, ''))

it('varje minispel har ett resultat i den gemensamma tabellen', () => {
  const specs = readdirSync(new URL('../../docs/specs/minispel', import.meta.url)).filter(file => /^[a-z-]+\.md$/.test(file)).map(file => file.slice(0, -3))
  expect(Object.keys(RESULTAT).sort()).toEqual(specs.sort())
})

it.each(Object.entries(RESULTAT))('%s: tabell med Plats, Spelare och Poäng, utan totalpoäng', (_, view) => {
  const html = renderToStaticMarkup(view)
  expect(html).toContain('class="resultattabell')
  expect(columns(html).slice(0, 3)).toEqual(['Plats', 'Spelare', 'Poäng'])
  expect(html).not.toMatch(/[Tt]otalt/)
})

it('en rad per spelare med plats, flest poäng först, och lika poäng ger samma plats', () => {
  const html = renderToStaticMarkup(<Resultattabell rows={[{ seat: 1, points: 0 }, { seat: 2, points: 30 }, { seat: 3, points: 30 }]} />)
  expect([...html.matchAll(/data-seat="(\d)"[^>]*><td>.*?<b>(\d)<\/b>/g)].map(row => [row[1], row[2]])).toEqual([['2', '1'], ['3', '1'], ['1', '3']])
})

// Ägaren 2026-12-28: ”flex på cardesen … så alla syns, oavsett om det är 2 eller 30 spelare”.
it.each([[2, 1, 'stor'], [4, 2, 'stor'], [8, 2, 'mellan'], [16, 3, 'tät'], [30, 4, 'tät']])('%i spelare: ett kort var i en enda tabell, %i i bredd', (count, columns_, size) => {
  const html = renderToStaticMarkup(<Resultattabell rows={Array.from({ length: count }, (_, i) => ({ seat: i + 1, points: count - i }))} />)
  expect(html.match(/<table/g)).toHaveLength(1)
  expect(html.match(/data-seat=/g)).toHaveLength(count)
  expect(html).toContain(`--kort:${columns_}`)
  expect(html).toContain(`resultattabell ${size}`)
})

it('använda fördelar står efter tabellen, och ingenting om ingen använt någon', () => {
  const rows = [{ seat: 1, earned: 10, total: 10 }]
  const used = renderToStaticMarkup(<Resultat tv names={names} result={{ rows, advantages: [{ seat: 1, kind: 'peek' }] }} />)
  expect(used.indexOf('Använda fördelar: Kanel (Tjuvkika)')).toBeGreaterThan(used.lastIndexOf('</table>'))
  expect(renderToStaticMarkup(<Resultat tv result={{ rows, advantages: [] }} />)).not.toContain('fördelar')
})

// #1103, ägaren 2026-12-28: ”alla minispel ska få samma tabell”, och ordet totalt försvinner i julcharaderna och paketet.
it.each([
  ['julcharadernas kort', <CharadeChoices round={{ answer: 'En katt', correct: [2] }} nisse={seat => names[seat - 1]!} />],
  ['paketet som smäller', <ParcelTv names={names} profiles={[]} paused={false} parcel={{ round: 1, rounds: 3, stage: 'boom', holder: 2, players: [{ seat: 1, points: 12, total: 4321, soot: false }, { seat: 2, points: 0, total: 7, soot: true }] }} />]
])('%s visar ingen totalsumma', (_, view) => {
  expect(renderToStaticMarkup(view)).not.toMatch(/[Tt]otalt|4321/)
})

// Ägarens förebild (2026-12-28, #1103): tavla med pynt, rubriken Resultat, medaljer för platsen och spelarens eget namn störst.
it('spelarens riktiga namn står störst, nissenamnet litet i citattecken, och platsen i en medalj', () => {
  const html = renderToStaticMarkup(<Resultattabell names={names} profiles={[{ seat: 1, id: 'N01', playerName: 'Kim' }]} rows={[{ seat: 1, points: 30, detail: '36,0 s', clock: true }, { seat: 2, points: 0 }]} />)
  expect(html).toContain('<b>Kim</b><span> ”Kanel”</span>')
  expect(html).toContain('<b>Snöa</b>')
  expect(html).toContain('<span class="medalj">')
  expect(html).toContain('<span>Resultat</span>')
  expect(html).toContain('data-place="1"')
  expect(html).toContain('data-place="2"')
  expect(html).toContain('resultat-klocka')
  // Pyntet läses inte upp.
  for (const svg of html.match(/<svg[^>]*>/g)!) expect(svg).toContain('aria-hidden="true"')
  for (const img of html.match(/<img[^>]*>/g)!) expect(img).toContain('alt=""')
  // Ägarens egna bilder. Plats 4 och uppåt har bara siffran.
  for (const name of ['krans', 'lager', 'avdelare', 'guld', 'silver']) {
    expect(html).toContain(`/resultat/${name}.webp`)
    expect(existsSync(new URL(`../public/resultat/${name}.webp`, import.meta.url))).toBe(true)
  }
  expect(renderToStaticMarkup(<Resultattabell rows={[{ seat: 1, points: 1, place: 4 }]} />)).toContain('<span class="medalj"><b>4</b></span>')
})

it('inget minispel ändrar tabellens utseende', () => {
  for (const file of ['./saker.css', './skridsko/skridsko.css']) expect(readFileSync(new URL(file, import.meta.url), 'utf8')).not.toContain('resultat-namn')
})

it('i berättelsen står platsens namn på tavlan, i Bara minispel bär spelets rubrik namnet', () => {
  const rows = [{ seat: 1, points: 10, place: 1 }]
  expect(renderToStaticMarkup(<Plats value={placeNames['frusna-sjon']}><Resultattabell rows={rows} /></Plats>)).toContain('<p class="resultat-plats">Frusna sjön</p>')
  expect(renderToStaticMarkup(<Resultattabell rows={rows} />)).not.toContain('resultat-plats')
  for (const scene of Object.keys(scenes)) expect(placeNames[scene as keyof typeof scenes]).toBeTruthy()
})

it('porträttet visar huvudet med luvan, utan krans eller cirkel, även för en plats utan profil (#1106)', () => {
  const html = renderToStaticMarkup(<Resultattabell rows={[{ seat: 1, points: 10, place: 1 }]} />)
  expect(html).toContain('data-view="portratt"')
  expect(html).not.toContain('ring.webp')
})

it('tiden har klocksymbolen även i skridskoloppet', () => {
  expect(renderToStaticMarkup(RESULTAT.skridskolopp!)).toContain('resultat-klocka')
})
