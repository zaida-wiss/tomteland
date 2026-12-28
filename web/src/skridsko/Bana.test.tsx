import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Bana, journey } from './Bana'

// Testgräns (#1052): hur långt man har kommit in, vilka bilder som syns ut.
describe('resan mot kyrkan', () => {
  it('börjar med kyrkan långt bort, utan zoom', () => {
    expect(journey(0)).toEqual({ zoom: [1, 1, 1], halfway: 0, arrived: 0 })
  })

  it('zoomar långsamt i varje bild medan den syns', () => {
    for (const [index, from, to] of [[0, 0, .3], [1, .5, .75], [2, .95, 1]] as const) {
      expect(journey(to).zoom[index]).toBeGreaterThan(journey(from).zoom[index])
      expect(journey(to).zoom[index]).toBeLessThan(1.3)
    }
  })

  it('tonar i lång korstoning, utan hopp, till halvvägs och sedan framme', () => {
    const strokes = Array.from({ length: 31 }, (_, pos) => journey(pos / 30))
    for (const part of ['halfway', 'arrived'] as const) {
      const shown = strokes.map(s => s[part])
      expect([shown[0], shown.at(-1)]).toEqual([0, 1])
      // Varje tag ändrar bara lite, och toningen pågår i många tag.
      expect(Math.max(...shown.slice(1).map((v, i) => v - shown[i]!))).toBeLessThan(.15)
      expect(shown.filter(v => v > 0 && v < 1).length).toBeGreaterThanOrEqual(8)
    }
    expect(journey(.6)).toMatchObject({ halfway: 1, arrived: 0 })
  })

  it('håller sig inom banan', () => {
    expect(journey(-1)).toEqual(journey(0))
    expect(journey(2)).toEqual(journey(1))
  })

  // Alla tre ligger i sidan från början, så att de är hämtade innan de tonas in.
  it('har alla tre bilderna från start och visar dem i ordning till mål', () => {
    const at = (pos: number) => renderToStaticMarkup(<Bana racer={() => ({ name: 'Nisse', portrait: null })} skating={{
      stage: 'racing', round: 1, rounds: 6, heat: 1, heats: 1, length: 30, remaining: 1000, track: [], racers: [{ seat: 1, pos }]
    }} />)
    expect([...at(0).matchAll(/class="skridsko-vy" src="([^"]+)"/g)].map(m => m[1])).toEqual([
      '/bakgrunder/skridskobanan.webp', '/bakgrunder/skridskobanan-halvvags.webp', '/bakgrunder/skridskobanan-framme.webp'
    ])
    const top = (pos: number) => [...at(pos).matchAll(/--syns:([\d.]+)/g)].map(m => Number(m[1]) > .5).lastIndexOf(true)
    expect([0, 18, 30].map(top)).toEqual([0, 1, 2])
  })
})
