import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { BokstavsgrotenMobil, BokstavsgrotenTv } from './Bokstavsgroten'

type Letters = NonNullable<GameView['letters']>
const names = ['Kanel', 'Snöa', 'Gran']
const running: Letters = { remaining: 125000, finished: false, scores: [{ seat: 1, solved: 2 }, { seat: 2, solved: 0 }] }
const mine = (tiles: string[], solved: string[] = [], finished = false, groups = [tiles.length]): Letters => ({ ...running, finished, me: { tiles, groups, solved } })
const mobile = (letters: Letters) => renderToStaticMarkup(<BokstavsgrotenMobil letters={letters} move={() => {}} skip={() => {}} />)
const tv = (letters: Letters) => renderToStaticMarkup(<BokstavsgrotenTv letters={letters} names={names} />)

it('TV:n säger vad man ska göra och visar klockan och antal lösta ord', () => {
  const html = tv(running)
  expect(html).toContain('Flytta på bokstäverna')
  expect(html).toMatch(/role="timer"[^>]*>2:05</)
  expect(html).toMatch(/Kanel.*2 ord.*Snöa.*0 ord/)
})

it('TV:n visar efter slutet placering och tomtepengar i ordning', () => {
  const html = tv({ remaining: 0, finished: true, scores: [{ seat: 2, solved: 3, place: 1, amount: 60 }, { seat: 1, solved: 1, place: 2, amount: 40 }] })
  expect(html).toMatch(/Snöa.*3 ord.*60.*Kanel.*1 ord.*40/)
  expect(html).not.toContain('role="timer"')
})

it('mobilen visar bokstäverna som knappar, två symbolknappar och ingen instruktion', () => {
  const html = mobile(mine(['l', 'u', 'j']))
  expect(html.match(/data-tile/g)).toHaveLength(3)
  expect(html).toContain('aria-label="Hoppa över ordet"')
  expect(html).toContain('aria-label="Lyssna"')
  expect(html.match(/<button/g)).toHaveLength(5)
  expect(html.replace(/<[^>]*>/g, '')).toBe('luj')
})

it('mobilen visar ett löst ord med symbol och text', () => {
  expect(mobile(mine(['n', 'e', 'r'], ['jul']))).toMatch(/role="status"[^>]*>.*✓.*jul/)
})

it('mobilen har inga bokstäver när spelet är slut eller när man inte är med', () => {
  expect(mobile(mine([], ['jul'], true))).not.toContain('data-tile')
  expect(mobile(running)).toContain('Titta på TV:n')
  expect(mobile(running)).not.toContain('<button')
})

it('mobilen samlar bokstäverna i ord, så att varje ord står för sig och inget ord bryts mitt i', () => {
  const html = mobile(mine(['o', 'm', 't', 'e', 'n', 't', 'a', 'e', 'r', 'g'], [], false, [6, 4]))
  expect(html.match(/class="bokstav-ord"/g)).toHaveLength(2)
  expect(html.match(/data-tile/g)).toHaveLength(10)
  expect(html.replace(/<[^>]*>/g, '')).toBe('omtentaerg')
})

it('varje bokstav sitter på ett eget understreck, och ett ord står på en enda rad', () => {
  const html = mobile(mine(['o', 'm', 't', 'e', 'n', 't', 'a', 'e', 'r', 'g'], [], false, [6, 4]))
  expect(html.match(/class="bokstav-plats"/g)).toHaveLength(10)
  expect(html.match(/class="bokstav-plats"><button[^>]*data-tile/g)).toHaveLength(10)
  expect(html.match(/class="bokstav-ord" style="--n:6"/g)).toHaveLength(1)
  expect(html.match(/class="bokstav-ord" style="--n:4"/g)).toHaveLength(1)
})
