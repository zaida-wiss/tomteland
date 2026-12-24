import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { ElfPicker, hasMoreBelow } from './ElfPicker'

const choices = Array.from({ length: 30 }, (_, i) => ({
  seat: i + 1, name: 'Nisse ' + (i + 1), id: 'n' + ((i % 30) + 1), face: undefined, photo: undefined,
}))

const noop = () => {}

it('visar en ruta per valbar spelare med bara namn och ansikte, och läser upp namnet', () => {
  const markup = renderToStaticMarkup(
    <ElfPicker label="Välj en nisse" choices={choices} describe={n => n + ' gissade rätt'} onPick={noop} />)
  const buttons = markup.match(/<button /g)
  expect(buttons).toHaveLength(30)
  expect(markup).toContain('aria-label="Nisse 30 gissade rätt"')
  expect(markup).toContain('aria-label="Välj en nisse"')
  expect(markup).not.toMatch(/anslut|tomtepeng|uppkopplad|klar|väntar/i)
})

it('markerar den valda med ram, bock och aria-pressed, utan att färg är ensam signal', () => {
  const markup = renderToStaticMarkup(
    <ElfPicker label="Välj en nisse" choices={choices} selected={7} onPick={noop} />)
  expect(markup).toContain('aria-pressed="true"')
  expect(markup.match(/aria-pressed="true"/g)).toHaveLength(1)
  expect(markup).toMatch(/class="elf-picker-ruta valt"[^>]*aria-pressed="true"|aria-pressed="true"[^>]*class="elf-picker-ruta valt"/)
  expect(markup).toContain('>✓<')
})

it('visar långa namn i sin helhet', () => {
  const long = 'Pepparkakshjälpen Snöflingan Kanelbullen Mandelsnurran'
  const markup = renderToStaticMarkup(
    <ElfPicker label="Välj" choices={[{ seat: 1, name: long }]} onPick={noop} />)
  expect(markup).toContain(long)
  expect(markup).not.toContain('…')
})

it('säger att det finns mer nedanför när listan inte är slut', () => {
  expect(hasMoreBelow({ scrollTop: 0, clientHeight: 300, scrollHeight: 900 })).toBe(true)
  expect(hasMoreBelow({ scrollTop: 600, clientHeight: 300, scrollHeight: 900 })).toBe(false)
  expect(hasMoreBelow({ scrollTop: 0, clientHeight: 300, scrollHeight: 300 })).toBe(false)
})
