import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { Advantage, GameView } from '@tomteland/shared'
import { Fordelar, FordelSvar, FordelVal, usable } from './Fordelar'

const advantage = (kind: Advantage['kind']) => ({ id: 'f1', kind, price: 40 })
const choices = [{ seat: 2, name: 'Glimma' }, { seat: 3, name: 'Pontus' }]
const view = (extra: Partial<GameView>) => ({ phase: 'round-2', paused: false, players: 3, done: 0, starters: 0, needed: 2, ...extra }) as GameView
const detail = (kind: Advantage['kind'], props: { usable?: boolean, target?: number, escape?: GameView['escape'] } = {}) => renderToStaticMarkup(
  <FordelVal advantage={advantage(kind)} choices={choices} usable={props.usable ?? true} target={props.target} escape={props.escape}
    pick={() => {}} back={() => {}} use={() => {}} />)
const useButton = (html: string) => html.match(/<button[^>]*class="fordelar-anvand"[^>]*>/)![0]

// #632: i lådan trycker man först på fördelen. Ingenting används av det.
it('varje fördel i lådan är en knapp med bild och namn', () => {
  const html = renderToStaticMarkup(<Fordelar advantages={[advantage('peek')]} use={() => {}} />)
  expect(html).toMatch(/<li><button[^>]*><img[^>]*class="fordel-bild"(?:(?!<\/button>).)*<span>Tjuvkika<\/span><\/button><\/li>/)
  expect(html).not.toContain('Använd')
})

it('den valda fördelen visar vad den gör och en Använd-knapp med symbol och text', () => {
  const html = detail('pass')
  expect(html).toContain('Skicka uppgiften vidare när du blir utpekad.')
  expect(html).toMatch(/<button[^>]*class="fordelar-anvand"[^>]*><svg[^>]*class="icon"(?:(?!<\/button>).)*Använd<\/button>/)
  expect(useButton(detail('pass', { escape: { pass: 'f1', choices: [] } }))).not.toContain('disabled')
})

it('Använd är avstängd när fördelen inte får användas nu', () => {
  expect(useButton(detail('pass', { usable: false }))).toContain('disabled')
})

// Beslut 2026-12-24: man väljer spelare före Använd, utom vid Peka ut där valet kommer efter.
it.each(['reveal', 'peek', 'hacker'] as const)('%s: man väljer en spelare före Använd', kind => {
  expect(detail(kind)).toContain('Glimma')
  expect(useButton(detail(kind))).toContain('disabled')
  expect(useButton(detail(kind, { target: 2 }))).not.toContain('disabled')
  // Den valda har lämnat spelet.
  expect(useButton(detail(kind, { target: 4 }))).toContain('disabled')
})

it.each(['pass', 'point'] as const)('%s: inget val av spelare utan att den behövs', kind => {
  expect(detail(kind)).not.toContain('Glimma')
})

it('point: Använd går direkt', () => {
  expect(useButton(detail('point'))).not.toContain('disabled')
})

// #632: fördelar används bara i förberedelsen före ett minispel, och aldrig när spelet är pausat.
it('användning är tillåten i förberedelsen Snart minispel', () => {
  expect(usable(view({ preparation: { about: 'x', missing: [], votes: 0, voted: false, ready: false } }))).toBe(true)
})

it('användning är inte tillåten under minispel, efter minispel, under Would you rather eller när spelet är pausat', () => {
  expect(usable(view({ minigame: {} as GameView['minigame'] }))).toBe(false)
  expect(usable(view({ wait: { after: true, remaining: 1000 } }))).toBe(false)
  expect(usable(view({ wyr: {} as GameView['wyr'] }))).toBe(false)
  expect(usable(view({ wait: { after: false, remaining: 1000 } }))).toBe(false)
  expect(usable(view({ preparation: { about: 'x', missing: [], votes: 0, voted: false, ready: false }, paused: true }))).toBe(false)
  expect(usable(view({}))).toBe(false)
})

// #497: bara den som tjuvkikade får se svaret, med text och uppläsning.
it('Tjuvkika visar vems ledtråd det är, texten och en ljudknapp', () => {
  const html = renderToStaticMarkup(<FordelSvar answer={{ kind: 'peek', nr: 1, seat: 2, found: true, text: 'Det var inte vanten.', clip: 'ledtrad-psst' }} names={['Anna', 'Glimma']} close={() => {}} />)
  expect(html).toContain('Glimma')
  expect(html).toContain('Det var inte vanten.')
  expect(html).toContain('aria-label="Läs upp"')
})

it('fanns inget nytt får man veta att fördelen är kvar', () => {
  const html = renderToStaticMarkup(<FordelSvar answer={{ kind: 'peek', nr: 1, seat: 2, found: false }} names={['Anna', 'Glimma']} close={() => {}} />)
  // Ägaren 2026-12-31 (#1364): texten visas och går att få uppläst.
  expect(html).toContain('Här fanns det inga nya ledtrådar att hämta tyvärr. Din Tjuvkika är kvar.')
  expect(html).toContain('aria-label="Läs upp"')
})

// #494: Friköp förbrukas aldrig utan verkan, så Använd går bara när man kan slippa.
it('Friköp går att använda först när man är utpekad eller lottad', () => {
  expect(useButton(detail('pass'))).toContain('disabled')
  expect(detail('pass')).toContain('Går att använda när du blir utpekad eller lottad att visa.')
  expect(useButton(detail('pass', { escape: { pass: 'f1', choices: [] } }))).not.toContain('disabled')
  const pick = { pass: 'f1', choices: [2, 3] }
  expect(useButton(detail('pass', { escape: pick }))).toContain('disabled')
  expect(useButton(detail('pass', { escape: pick, target: 2 }))).not.toContain('disabled')
})

// #498: Avslöja uppdrag säger om det fanns ett uppdrag, och går även i detektivstugan.
it.each([[true, 'Glimma hade ett uppdrag. Nu har det misslyckats.'], [false, 'Glimma har inget aktiverat uppdrag.']] as const)('avslöjat (%s)', (found, text) => {
  const html = renderToStaticMarkup(<FordelSvar answer={{ kind: 'reveal', nr: 1, seat: 2, found }} names={['Anna', 'Glimma']} close={() => {}} />)
  expect(html).toContain(text)
  expect(html).not.toContain('Tjuvkika')
})

it('Avslöja uppdrag går att använda i detektivstugan, de andra bara i förberedelsen', () => {
  const cabin = view({ wait: { after: true, remaining: 1000 } })
  expect(usable(cabin, 'reveal')).toBe(true)
  expect(usable(cabin, 'peek')).toBe(false)
  expect(usable(view({ paused: true, wait: { after: true, remaining: 1000 } }), 'reveal')).toBe(false)
  expect(usable(view({ wait: { after: false, remaining: 1000 } }), 'reveal')).toBe(false)
})
