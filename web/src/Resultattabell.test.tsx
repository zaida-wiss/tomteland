import { readdirSync } from 'node:fs'
import { expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { ReactElement } from 'react'
import { BokstavsgrotenTv } from './Bokstavsgroten'
import { DrawingTv } from './Drawing'
import { GissaTidenTv } from './GissaTiden'
import { Utfall } from './Reaktionsfoto'
import { Resultat } from './Resultat'
import { Resultattabell } from './Resultattabell'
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
  'rita-gissa': <DrawingTv names={names} drawing={{ stage: 'finished', word: 'Katt', strokes: [], nr: 1, match: { turn: 1, turns: 6, drawer: 1, correct: [2], points: [0, 50] } }} />,
  skridskolopp: <LoppTv names={names} profiles={[]} race={{ stage: 'done', round: 1, rounds: 1, length: 100, tau: 1200, drift: .0004, remaining: 0, racers: [], results: [{ seat: 2, place: 1, ms: 21000, amount: 60 }] }} />,
  skridskoakning: <SkridskoTv names={names} profiles={[]} skating={{ stage: 'done', round: 1, rounds: 1, length: 100, glide: 0, remaining: 0, track: [], racers: [], results: [{ seat: 2, place: 1, ms: 41000, amount: 60 }] }} />
}

const columns = (html: string) => [...html.matchAll(/<th scope="col">([^<]*)<\/th>/g)].map(match => match[1])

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
  expect([...html.matchAll(/data-seat="(\d)"[^>]*><td>(\d)<\/td>/g)].map(row => [row[1], row[2]])).toEqual([['2', '1'], ['3', '1'], ['1', '3']])
  // Raderna turas om med färg. Platsen, ansiktet och namnet skiljer dem också åt.
  expect([...html.matchAll(/data-farg="(\d)"/g)].map(row => row[1])).toEqual(['0', '1', '2'])
})

it('30 spelare delas i fyra spalter om högst åtta, var och en med sina rubriker', () => {
  const html = renderToStaticMarkup(<Resultattabell rows={Array.from({ length: 30 }, (_, i) => ({ seat: i + 1, points: 30 - i }))} />)
  expect(html.match(/<table>/g)).toHaveLength(4)
  expect(html.match(/data-seat=/g)).toHaveLength(30)
  expect(html).toContain('--rader:8')
  expect(columns(html)).toHaveLength(12)
})

it('använda fördelar står efter tabellen, och ingenting om ingen använt någon', () => {
  const rows = [{ seat: 1, earned: 10, total: 10 }]
  const used = renderToStaticMarkup(<Resultat tv names={names} result={{ rows, advantages: [{ seat: 1, kind: 'peek' }] }} />)
  expect(used.indexOf('Använda fördelar: Kanel (Tjuvkika)')).toBeGreaterThan(used.lastIndexOf('</table>'))
  expect(renderToStaticMarkup(<Resultat tv result={{ rows, advantages: [] }} />)).not.toContain('fördelar')
})
