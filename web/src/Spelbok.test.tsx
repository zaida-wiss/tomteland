import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vitest'
import { Spelbok } from './Spelbok'

// Ägaren 2026-12-28 (#1126): larmet ligger överst i spelboken, med uppläsning av det befintliga klippet.
const minne = new Map<string, string>()
vi.stubGlobal('localStorage', { getItem: (k: string) => minne.get(k) ?? null, setItem: (k: string, v: string) => { minne.set(k, v) }, removeItem: (k: string) => { minne.delete(k) } })
// Utan webbläsare: inget fönster, så utvecklingens exempelbok fylls inte i.
const fonster: { parent?: unknown } = {}
fonster.parent = fonster
vi.stubGlobal('window', fonster)
afterEach(() => minne.clear())
const alarm = { text: 'Postbudet slår larm! Säcken är borta.', clip: 'berattare-larm-x', event: 'theft' as const }
const bok = (oppen: boolean, larm?: typeof alarm) => renderToStaticMarkup(<Spelbok rum="r" oppen={oppen} alarm={larm} />)

it('visar larmet överst, före flikarna, med en ljudknapp', () => {
  const html = bok(true, alarm)
  expect(html).toContain(alarm.text)
  expect(html).toContain('src="/handelser/theft.webp"')
  expect(html).toContain('aria-label="Läs upp"')
  expect(html.indexOf(alarm.text)).toBeLessThan(html.indexOf('role="tablist"'))
})

// Ägaren 2026-12-31: ”alla ska ha bilden i anteckningar och texten om vad som har hänt i det aktuella mysteriet” (#1394).
it.each([false, true])('visar mysteriets egen bild i anteckningarna (barn: %s)', barn => {
  const html = renderToStaticMarkup(<Spelbok rum="r" oppen barn={barn} alarm={{ ...alarm, story: 'grot' }} />)
  expect(html).toContain('src="/mysterier/grot.webp"')
  expect(html).not.toContain('/handelser/')
  expect(html).toContain(alarm.text)
})

it('visar inget larm i en stängd bok eller innan något har hänt', () => {
  expect(bok(false, alarm)).not.toContain(alarm.text)
  expect(bok(true)).not.toContain('Läs upp')
})

// Ägaren 2026-12-30 (#1303, #1229): varje ledtråd i spelboken går att få uppläst, för både barn och vuxna.
const clues = [{ id: '1', text: 'Det var inte lyktan.', clip: 'ledtrad-psst+ledtrad-a', out: {} }, { id: '2', text: 'Den skyldige har röd luva.', clip: 'ledtrad-psst+ledtrad-b', out: {} }]

it.each([false, true])('listar hörda ledtrådar med en ljudknapp var (barn: %s)', barn => {
  const html = renderToStaticMarkup(<Spelbok rum="r" oppen clues={clues} barn={barn} />)
  const lista = html.match(/<ul aria-label="Hörda ledtrådar"[\s\S]*?<\/ul>/)![0]
  for (const { text } of clues) expect(lista).toContain(text)
  expect(lista.match(/aria-label="Läs upp"/g)).toHaveLength(2)
  expect(html).toContain('Ta på dig hörlurar eller sänk volymen.')
})

it('visar ingen ledtrådslista innan spelaren har hört något', () => {
  expect(bok(true)).not.toContain('Hörda ledtrådar')
})
