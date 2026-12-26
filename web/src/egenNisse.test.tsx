import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { ElfProfile, GameView } from '@tomteland/shared'
import { Profiles } from './Profiles'

const profiles = [{ seat: 1, id: 'N01', name: 'Bus-Nisse', coins: 0, status: 'online' }] as unknown as ElfProfile[]
const html = (game: object) => renderToStaticMarkup(<Profiles shared={false} profiles={profiles} game={game as GameView} />)

// #379: under introduktionen visas den egna nissen stor, så att detaljerna syns. Andra vyer ingår inte.
it('den egna nissen är stor och visas i hel figur under introduktionen', () => {
  expect(html({ phase: 'intro' })).toContain('roster own own-stor')
  expect(html({ phase: 'intro' })).toContain('elf-portrait full')
})

// Finns det något att välja eller bjuda på får det plats, annars hamnar knapparna utanför skärmen (#884).
it('nissen är liten när man ska bjuda i auktionen eller välja vem som pekas ut', () => {
  for (const game of [{ phase: 'intro', auction: {} }, { phase: 'intro', pointing: {} }]) {
    expect(html(game)).not.toContain('own-stor')
  }
})

it('andra vyer är oförändrade, också Would you rather under introduktionen', () => {
  for (const game of [{ phase: 'round-2' }, { phase: 'intro', wyr: {} }]) {
    expect(html(game)).not.toContain('own-stor')
    expect(html(game)).toContain('elf-portrait face')
  }
})
