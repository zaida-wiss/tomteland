import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { Fordelar, usable } from './Fordelar'

const peek = { id: 'f1', kind: 'peek' as const, price: 40 }
const view = (extra: Partial<GameView>) => ({ phase: 'round-2', paused: false, players: 3, done: 0, starters: 0, needed: 2, ...extra }) as GameView

// #632: Använd-knappen finns på varje köpt fördel, med symbol och text. Den är avstängd när fördelen inte får användas.
it('en köpt fördel har en Använd-knapp med symbol och text', () => {
  const html = renderToStaticMarkup(<Fordelar advantages={[peek]} usable use={() => {}} />)
  expect(html).toMatch(/<button[^>]*>(?:(?!<\/button>).)*<svg[^>]*class="icon"(?:(?!<\/button>).)*Använd<\/button>/)
  expect(html).not.toContain('disabled')
})

it('Använd är avstängd när fördelen inte får användas nu', () => {
  const html = renderToStaticMarkup(<Fordelar advantages={[peek]} use={() => {}} />)
  expect(html).toMatch(/<button[^>]*disabled=""[^>]*>(?:(?!<\/button>).)*Använd<\/button>/)
})

// #632: fördelar används bara i förberedelsen före ett minispel, och aldrig när spelet är pausat.
it('användning är tillåten i förberedelsen och i fönstret före minispelet', () => {
  expect(usable(view({ preparation: { missing: [], votes: 0, voted: false, ready: false } }))).toBe(true)
  expect(usable(view({ wait: { after: false, remaining: 1000 } }))).toBe(true)
})

it('användning är inte tillåten under minispel, efter minispel, under Would you rather eller när spelet är pausat', () => {
  expect(usable(view({ minigame: {} as GameView['minigame'] }))).toBe(false)
  expect(usable(view({ wait: { after: true, remaining: 1000 } }))).toBe(false)
  expect(usable(view({ wyr: {} as GameView['wyr'] }))).toBe(false)
  expect(usable(view({ wait: { after: false, remaining: 1000 }, paused: true }))).toBe(false)
  expect(usable(view({}))).toBe(false)
})
