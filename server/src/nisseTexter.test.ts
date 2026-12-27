import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { newGame, play, view } from './engine.js'
import { NISSAR } from './nisseTexter.js'

const doc = readFileSync(new URL('../../docs/design/NISSE_PERSONLIGHET.md', import.meta.url), 'utf8')
// Tabellen har kolumnerna ID, namn, syssla och personlighet. Sysslan är ett förslag som inte är godkänt (#898).
const rows = doc.split('\n').filter(line => /^\| N\d\d \|/.test(line)).map(line => line.split('|').slice(1, -1).map(cell => cell.trim()))

describe('nissarnas godkända texter', () => {
  it('alla 30 har namn och text, ordagrant lika med spelboken i specen', () => {
    const ids = Array.from({ length: 30 }, (_, i) => 'N' + String(i + 1).padStart(2, '0'))
    expect(rows.map(row => row[0])).toEqual(ids)
    expect(NISSAR).toEqual(Object.fromEntries(rows.map(row => [row[0], { namn: row[1], text: row.at(-1) }])))
  })

  it('texterna skickas varken till mobiler eller TV', () => {
    const players = ['a', 'b', 'c']
    let game = play(newGame(), { type: 'start', players })!
    for (const phase of ['intro', 'round-2', 'final'] as const) {
      game = { ...game, phase }
      for (const player of [undefined, ...players]) {
        const sent = JSON.stringify(view(game, player))
        for (const { text } of Object.values(NISSAR)) expect(sent).not.toContain(text)
      }
    }
  })
})
