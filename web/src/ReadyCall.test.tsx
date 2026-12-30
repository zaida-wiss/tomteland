import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { CallView } from './AnonymousCall'
import { Charades } from './Charades'
import { DrawingMobile } from './Drawing'
import { GissaTidenMobil } from './GissaTiden'
import { Preparation } from './Preparation'
import { ReadyButton, ReadyCall } from './ReadyCall'

// #967: redo är en grön knapp med texten Redo och en bock, aldrig en lur. Ljudknappen finns i samma vy (#790).
const luren = /M6\.6 10\.8/
function expectRedo(html: string) {
  expect(html).toMatch(/<button[^>]*class="ready-call nasta"[^>]*><svg[^>]*>(?:(?!<\/button>).)*<\/svg>Redo<\/button>/)
  expect(html).toContain('aria-label="Läs upp"')
  expect(html).not.toMatch(luren)
  expect(html).not.toContain('Jag är redo')
}

it('knappen har en bock, texten Redo och en ljudknapp bredvid', () => {
  expectRedo(renderToStaticMarkup(<ReadyCall onReady={() => {}} />))
})

it('Klar på resultatskärmen ser likadan ut och gråas när man har tryckt', () => {
  const html = renderToStaticMarkup(<ReadyButton text="Klar" disabled onClick={() => {}} />)
  expect(html).toMatch(/<button[^>]*class="ready-call nasta"[^>]*disabled=""[^>]*><svg[^>]*>(?:(?!<\/button>).)*<\/svg>Klar<\/button>/)
})

it('Snart minispel använder den gröna Redo-knappen', () => {
  const game = { preparation: { about: 'Julcharader', missing: [1], ready: false, voted: false, votes: 0 }, me: {}, needed: 2, names: ['A'] }
  expectRedo(renderToStaticMarkup(<Preparation game={game as never} choose={() => {}} />))
})

it('mellansteget i Gissa tiden använder den gröna Redo-knappen', () => {
  const timing = { stage: 'ready', me: { stopped: false, redo: true }, stopped: [] }
  expectRedo(renderToStaticMarkup(<GissaTidenMobil timing={timing as never} begin={() => {}} stop={() => {}} redo={() => {}} />))
})

it('Rita-gissa använder den gröna Redo-knappen', () => {
  const drawing = { stage: 'waiting', strokes: [], nr: 1, drawer: 1 }
  expectRedo(renderToStaticMarkup(<DrawingMobile drawing={drawing as never} ready={() => {}} send={() => {}} guess={() => {}} skip={() => {}} />))
})

// #1224 (ägaren 2026-12-30): samtal har ingen Redo-knapp, bara den gröna luren.
it('ett samtal har ingen Redo-knapp', () => {
  for (const answered of [false, true]) {
    expect(renderToStaticMarkup(<CallView answered={answered} message="Hej" onAnswer={() => {}} />)).not.toContain('Redo')
  }
})

it('Julcharader använder den gröna Redo-knappen', () => {
  const round = { actor: 1, countdown: 0, reading: 0, remaining: 30000, finished: false, prompt: 'Tomte' }
  expectRedo(renderToStaticMarkup(<Charades round={round as never} tv={false} guess={() => {}} />))
})
