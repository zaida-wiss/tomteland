import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { InfoKnapp, InfoRuta, stegId } from './Info'
import texter from './stegregler.json'
import { aboutMinigame, MINIGAMES } from '../../server/src/playOrder'

// #445: informationssymbolen öppnar en ruta med berättarens senaste text och reglerna för pågående steg.
const game = (extra: object) => ({ phase: 'round-2', paused: false, me: {}, ...extra }) as unknown as GameView

it('symbolen har tillgängligt namn och ingen synlig text', () => {
  const html = renderToStaticMarkup(<InfoKnapp onClick={() => {}} expanded={false} />)
  expect(html).toContain('aria-label="Information"')
  expect(html.replace(/<[^>]+>/g, '').trim()).toBe('')
})

it('reglerna följer pågående steg', () => {
  expect(stegId(game({ phase: 'lobby' }))).toBe('lobby')
  expect(stegId(game({ phase: 'intro' }))).toBe('intro')
  expect(stegId(game({ phase: 'intro', wyr: {} }))).toBe('wyr')
  expect(stegId(game({ preparation: { about: texter['rita-gissa'] } }))).toBe('rita-gissa')
  expect(stegId(game({ preparation: { about: 'Något annat' } }))).toBe('snart')
  expect(stegId(game({ timing: { stage: 'running' } }))).toBe('gissa-tiden')
  expect(stegId(game({ sorting: { stage: 'running' } }))).toBe('sorteringskampen')
  expect(stegId(game({ sorting: { stage: 'running', kind: 'balloons' } }))).toBe('ballongtavling')
  expect(stegId(game({ reaction: { stage: 'photos' } }))).toBe('reaktionsfoto')
  expect(stegId(game({ bet: { stage: 'betting' } }))).toBe('saker-pa-det-muntligt')
  expect(stegId(game({ letters: { finished: false } }))).toBe('bokstavsgroten')
  expect(stegId(game({ drawing: {} }))).toBe('rita-gissa')
  expect(stegId(game({ minigame: { finished: false } }))).toBe('julcharader')
  expect(stegId(game({ auction: { resolved: false } }))).toBe('auktion')
  expect(stegId(game({ wait: {} }))).toBe('vantan')
  expect(stegId(game({}))).toBe('klar')
  expect(stegId(game({ phase: 'final' }))).toBe('final')
  expect(stegId(game({ winner: 1 }))).toBe('slut')
  expect(stegId(game({ paused: true, letters: { finished: false } }))).toBe('pausat')
})

it('rutan visar berättarens senaste text, reglerna, en ljudknapp och en kryssruta för att stänga', () => {
  const html = renderToStaticMarkup(<InfoRuta steg="gissa-tiden" berattat="Hör ni det?" close={() => {}} />)
  expect(html).toContain('Hör ni det?')
  expect(html).toContain(texter['gissa-tiden'])
  expect(html).toContain('aria-label="Läs upp"')
  expect(html).toContain('type="checkbox"')
  expect(renderToStaticMarkup(<InfoRuta steg="klar" close={() => {}} />)).toContain('Berättaren har inte sagt något än.')
})

it('varje regel har ett förinspelat klipp', () => {
  for (const id of Object.keys(texter)) expect(existsSync(new URL(`../public/audio/info-${id}.mp3`, import.meta.url)), id).toBe(true)
})

// Serverns förklaring före varje minispel ska kännas igen, annars får rutan fel regler.
it('förklaringen före varje minispel hittar minispelets regler', () => {
  for (const id of MINIGAMES) {
    const about = aboutMinigame({ wired: true, phase: 'round-2', order: [id] } as never, 30)
    expect(stegId(game({ preparation: { about } })), id).not.toBe('snart')
  }
})
