import type { ElfProfile, GameView } from '@tomteland/shared'
import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Profiles } from './Profiles'

const elf: ElfProfile = { id: 'N03', seat: 1, name: 'Glitternisse', playerName: 'Kim', level: 'child', status: 'online', coins: 0 }
const show = (shared: boolean, level: ElfProfile['level']) => renderToStaticMarkup(
  <Profiles shared={shared} profiles={[{ ...elf, level }]} game={{ phase: 'lobby' } as GameView} />)

it('ritar barnet mindre i mobilens lobby och säger det till skärmläsaren (#590)', () => {
  const markup = show(false, 'child')
  expect(markup).toContain('data-barn')
  expect(markup).toContain('aria-label="Glitternisse med standardprofil, barn"')
  expect(show(false, 'adult')).not.toMatch(/data-barn|, barn/)
})

it('ritar barnet mindre i TV:ns lobby och portal och säger det till skärmläsaren (#590)', () => {
  const markup = show(true, 'child')
  expect(markup.match(/data-barn/g)).toHaveLength(2)
  expect(markup).toContain('aria-label="Glitternisse med standardprofil, barn"')
  expect(markup).toContain('aria-label="Glitternisse, barn"')
  expect(show(true, 'adult')).not.toMatch(/data-barn|, barn/)
})
