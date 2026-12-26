import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { CallView } from './AnonymousCall'
import { Charades } from './Charades'
import { DrawingMobile } from './Drawing'
import { GissaTidenMobil } from './GissaTiden'
import { Preparation } from './Preparation'
import { ReadyCall } from './ReadyCall'

// #790: gröna luren är den enda Redo-signalen, och ljudknappen finns i samma vy.
function expectHandset(html: string, label: string) {
  expect(html).toMatch(new RegExp(`<button[^>]*class="ready-call nasta"[^>]*aria-label="${label}"[^>]*><svg`))
  expect(html).toContain('aria-label="Läs upp"')
  expect(html.replace(/<[^>]+>/g, ' ')).not.toMatch(/(^|\s)Redo(\s|$)/)
  expect(html).not.toContain('>Jag är redo<')
}

it('gröna luren har ett tillgängligt namn, ingen synlig text och en ljudknapp bredvid', () => {
  expectHandset(renderToStaticMarkup(<ReadyCall label="Redo" onReady={() => {}} />), 'Redo')
})

it('Snart minispel använder gröna luren', () => {
  const game = { preparation: { about: 'Julcharader', missing: [1], ready: false, voted: false, votes: 0 }, me: {}, needed: 2, names: ['A'] }
  expectHandset(renderToStaticMarkup(<Preparation game={game as never} choose={() => {}} />), 'Redo')
})

it('mellansteget i Gissa tiden använder gröna luren', () => {
  const timing = { stage: 'ready', me: { stopped: false, redo: true }, stopped: [] }
  expectHandset(renderToStaticMarkup(<GissaTidenMobil timing={timing as never} stop={() => {}} redo={() => {}} />), 'Redo')
})

it('Rita-gissa använder gröna luren', () => {
  const drawing = { stage: 'waiting', strokes: [], nr: 1, drawer: 1 }
  expectHandset(renderToStaticMarkup(<DrawingMobile drawing={drawing as never} ready={() => {}} send={() => {}} right={() => {}} skip={() => {}} />), 'Jag är redo')
})

it('samtalet använder gröna luren', () => {
  expectHandset(renderToStaticMarkup(<CallView state={{ phase: 'waiting' } as never} message="Hej" onAnswer={() => {}} onReady={() => {}} />), 'Jag är redo')
})

it('Julcharader använder gröna luren', () => {
  const round = { actor: 1, countdown: 0, reading: 0, remaining: 30000, finished: false, prompt: 'Tomte' }
  expectHandset(renderToStaticMarkup(<Charades round={round as never} tv={false} award={() => {}} protest={() => {}} vote={() => {}} />), 'Jag är redo')
})
