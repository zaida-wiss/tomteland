import { expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { BokstavsgrotenMobil, BokstavsgrotenTv } from './Bokstavsgroten'
import { munbild } from './bokstavsstod'

type Letters = NonNullable<GameView['letters']>
const names = ['Kanel', 'Snöa', 'Gran']
const running: Letters = { remaining: 125000, finished: false, scores: [{ seat: 1, solved: 2 }, { seat: 2, solved: 0 }] }
const mine = (tiles: string[], solved: string[] = [], finished = false, groups = [tiles.length]): Letters => ({ ...running, finished, me: { tiles, groups, solved, placed: tiles.map(() => null) } })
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
  // Tre bokstäver, tre tomma rutor (#794) och två symbolknappar.
  expect(html.match(/<button/g)).toHaveLength(8)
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
  // Två ord, både i raden överst och bland rutorna (#794).
  expect(html.match(/class="bokstav-ord"/g)).toHaveLength(4)
  expect(html.match(/data-tile/g)).toHaveLength(10)
  expect(html.replace(/<[^>]*>/g, '')).toBe('omtentaerg')
})

it('varje bokstav sitter på ett eget understreck, och ett ord står på en enda rad', () => {
  const html = mobile(mine(['o', 'm', 't', 'e', 'n', 't', 'a', 'e', 'r', 'g'], [], false, [6, 4]))
  expect(html.match(/class="bokstav-plats"/g)).toHaveLength(10)
  expect(html.match(/class="bokstav-plats"[^>]*><button[^>]*data-tile/g)).toHaveLength(10)
  expect(html.match(/class="bokstav-ord" style="--n:6"/g)).toHaveLength(2)
  expect(html.match(/class="bokstav-ord" style="--n:4"/g)).toHaveLength(2)
})

// Rutorna (#792, #794): bokstäverna ligger i raden överst och placeras därifrån i rutorna.
it('en bokstav i en ruta lämnar sin plats i raden, och varje bokstav syns en gång', () => {
  const letters = mine(['l', 'u', 'j'])
  letters.me!.placed = [2, null, null]
  const html = mobile(letters)
  expect(html.match(/data-tile/g)).toHaveLength(3)
  expect(html.match(/data-slot/g)).toHaveLength(3)
  expect(html.match(/data-home/g)).toHaveLength(3)
  expect(html).toMatch(/data-slot="0"[^>]*><button[^>]*data-tile="2"[^>]*>j</)
  expect(html).toContain('aria-label="Ruta 2, tom"')
  expect(html).toContain('aria-label="Tom plats i raden"')
  expect(html.replace(/<[^>]*>/g, '')).toBe('luj')
})

// Gul ram (#793): färg är aldrig ensam signal.
it('rutan med gul ram har också en bock med text, och bara den', () => {
  const letters = mine(['l', 'u', 'j'])
  letters.me!.placed = [2, null, null]
  expect(mobile(letters)).not.toContain('Rätt plats')
  letters.me!.hint = 0
  const html = mobile(letters)
  expect(html).toMatch(/class="bokstav-ruta bokstav-gul" data-slot="0"/)
  expect(html.match(/aria-label="Rätt plats"/g)).toHaveLength(1)
  expect(html).toContain('✓')
})

// #550: det hjälpen har lagt sitter fast, syns på mer än färg och sägs till skärmläsare.
it('en bokstav som hjälpen har lagt är märkt med lås och sägs till skärmläsare', () => {
  const letters = mine(['n', 'e', 'r'])
  letters.me = { ...letters.me!, placed: [2, null, null], locked: [0] }
  const html = mobile(letters)
  expect(html).toContain('bokstav-fast')
  expect(html).toContain('aria-label="Sitter fast"')
  expect(html).toMatch(/data-tile="2"[^>]*aria-disabled="true"/)
  expect(html).toContain('Bokstaven R hoppade till ruta 1.')
  expect(mobile(mine(['n', 'e', 'r']))).not.toContain('hoppade')
})

// #1225: barnet ser en liten bild på ordet hen just klarat.
it('visar en liten bild på det klarade ordet för barnet, inte för den vuxna', () => {
  const shown = (child: boolean, word = 'hus') => renderToStaticMarkup(<BokstavsgrotenMobil child={child} letters={mine(['n', 'e', 'r'], [word])} move={() => {}} skip={() => {}} />)
  expect(shown(true)).toContain('src="/rita/vardag-66.webp"')
  expect(shown(false)).not.toContain('<img')
  // Ett ord utan bild visas som förut.
  expect(shown(true, 'hej')).not.toContain('<img')
  expect(shown(true, 'hej')).toContain('hej')
})

// #1246: en bild av munnen för varje bokstav som kan ligga i ett ord.
it('varje svensk bokstav har en munbild', () => {
  expect(munbild('k')).toBe('/mun/k.webp')
  expect(['å', 'ä', 'ö'].map(munbild)).toEqual(['/mun/aa.webp', '/mun/ae.webp', '/mun/oe.webp'])
  for (const letter of 'abcdefghijklmnopqrstuvwxyzåäö') expect(existsSync(new URL('../public' + munbild(letter), import.meta.url)), letter).toBe(true)
})

it('ingen munbild visas förrän man har tryckt på en bokstav', () => {
  expect(renderToStaticMarkup(<BokstavsgrotenMobil child letters={mine(['n', 'e', 'r'])} move={() => {}} skip={() => {}} />)).not.toContain('/mun/')
})
