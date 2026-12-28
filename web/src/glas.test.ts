import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

// #1122: transparent glas, så att scenens bakgrund syns genom panelerna och modalerna.
const css = (file: string) => readFileSync(new URL(file, import.meta.url), 'utf8')
const style = css('./style.css')
const [r, g, b, alpha] = style.match(/--glas: rgba\(([^)]+)\)/)![1]!.split(',').map(Number) as [number, number, number, number]
const filter = style.match(/--glas-filter: ([^;]+);/)![1]!
const dim = Number(filter.match(/brightness\(([\d.]+)\)/)![1])
const blur = Number(filter.match(/blur\(([\d.]+)px\)/)![1])
const light = (channels: number[]) => channels.reduce((sum, value, i) => {
  const s = value / 255
  return sum + [.2126, .7152, .0722][i]! * (s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4)
}, 0)

it('bakgrunden syns genom glaset: minst en tredjedel av den, med mild suddning', () => {
  expect((1 - alpha) * dim).toBeGreaterThanOrEqual(.33)
  expect(blur).toBeGreaterThan(0)
  expect(blur).toBeLessThanOrEqual(8)
})

it('ljus och gul text går att läsa på glaset även över en helvit bakgrund (WCAG AA)', () => {
  const back = light([r, g, b].map(channel => channel * alpha + 255 * dim * (1 - alpha)))
  for (const text of [[0xff, 0xf7, 0xdb], [0xff, 0xd9, 0x8a]]) expect((light(text) + .05) / (back + .05)).toBeGreaterThanOrEqual(4.5)
})

it('dialogerna och de övriga rutorna använder samma glas, inte en egen tät platta', () => {
  for (const [file, rule] of [['./info.css', '.info-ruta {'], ['./misstankt.css', '.misstankt-blad {'], ['./bought-call.css', '.call-sheet'],
    ['./charades.css', '.charade:has(.kort-rutnat) {'], ['./minispel-ram.css', '.vantevy {']] as const) {
    const text = css(file)
    const start = text.indexOf(rule)
    expect(start, file).toBeGreaterThanOrEqual(0)
    const block = text.slice(start, text.indexOf('}', start))
    expect(block, file).toContain('background: var(--glas)')
    expect(block, file).toContain('backdrop-filter: var(--glas-filter)')
  }
})
