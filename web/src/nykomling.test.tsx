// #1317: den som skannar mitt i spelet går igenom samma steg som i lobbyn, eller får veta att hen väntar.
import type { ElfProfile, GameView } from '@tomteland/shared'
import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Profiles } from './Profiles'

const elf: ElfProfile = { id: 'N03', seat: 3, name: 'Knäck-Nisse', status: 'online', coins: 0 }
const show = (joining: GameView['joining'], level?: ElfProfile['level']) => renderToStaticMarkup(
  <Profiles shared={false} profiles={[{ ...elf, level }]} game={{ phase: 'round-3', joining } as GameView} />)

it('mitt i spelet börjar den nya med bilden, som i lobbyn', () => {
  expect(show('choose')).toContain('aria-label="Egen bild"')
})

it('den som väntar får veta att hen är med från nästa steg, utan lobbyns val', () => {
  const html = show('queued', 'adult')
  expect(html).toContain('Du är med från nästa steg')
  expect(html).not.toContain('Ta foto')
  expect(html).not.toContain('Slumpa')
})
