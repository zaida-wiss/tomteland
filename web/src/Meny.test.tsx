import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GameView } from '@tomteland/shared'
import { HostControls } from './HostControls'
import { stegId } from './Info'
import { MenyMobil, MenyTv } from './Meny'
import { MENU } from '../../server/src/mini'

// #816: efter portalen väljs hela spelet eller bara minispel, och läge B har en meny med en ruta per minispel.
// Ett stängt spel att prova med. I dag räcker två spelare till alla.
const games = MENU.map(item => ({ ...item, open: item.id !== 'rita-gissa', ...item.id === 'rita-gissa' && { players: 4 } }))

it('TV:n har en ruta med symbol och namn för varje byggt minispel', () => {
  const html = renderToStaticMarkup(<MenyTv games={games} pick={() => {}} />)
  expect(html.match(/<button/g)).toHaveLength(12)
  for (const name of ['Would you rather', 'Julcharader', 'Gissa tiden', 'Sorteringskampen', 'Ballongtävlingen', 'Reaktionsfoto',
    'Säker på det?', 'Bokstavsgröten', 'Rita-gissa', 'Skridskoåkning', 'Skridskolopp', 'Paketet som sprängs']) expect(html).toContain(name)
  expect(html.match(/class="meny-bild" aria-hidden="true"/g)).toHaveLength(12)
})

it('ett spel för få spelare säger varför, och går inte att välja', () => {
  const html = renderToStaticMarkup(<MenyTv games={games} pick={() => {}} />)
  expect(html).toContain('Minst 4 spelare')
  expect(html.match(/disabled=""/g)).toHaveLength(1)
})

it('mobilen har ingen knapp, bara var man väljer', () => {
  const html = renderToStaticMarkup(<MenyMobil />)
  expect(html).not.toContain('<button')
  expect(html).toContain('TV:n')
})

it('lobbyn har två val, och bara det låsta när kvällen redan har börjat', () => {
  const lobby = (mode?: 'full' | 'mini') => renderToStaticMarkup(<HostControls players={2} mode={mode} start={() => {}} />)
  expect(lobby()).toContain('Hela spelet')
  expect(lobby()).toContain('Bara minispel')
  expect(lobby('mini')).not.toContain('Hela spelet')
  expect(lobby('full')).not.toContain('Bara minispel')
})

it('i menyn handlar informationen om att ett minispel snart börjar', () => {
  expect(stegId({ phase: 'round-2', paused: false, menu: games } as unknown as GameView)).toBe('snart')
})
