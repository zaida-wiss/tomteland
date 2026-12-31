import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { Spelbok } from './Spelbok'

// Ägaren 2026-12-31 (#1367): vilka som har gissat och hur många rätt står i spelboken.
vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} })
const fonster: { parent?: unknown } = {}
fonster.parent = fonster
vi.stubGlobal('window', fonster)

it('listar varje gissning med namn och antal rätt', () => {
  const html = renderToStaticMarkup(<Spelbok rum="r" oppen gissningar={[{ seat: 1, correct: 2 }, { seat: 2, correct: 0 }]} namn={['Kanel-Nisse', 'Gran-Nisse']} />)
  const lista = html.match(/<ul aria-label="Gissningar hittills"[\s\S]*?<\/ul>/)![0]
  expect(lista).toContain('Kanel-Nisse gissade fel: 2 av 4 rätt')
  expect(lista).toContain('Gran-Nisse gissade fel: 0 av 4 rätt')
})

it('har ingen logg innan någon har gissat', () => {
  expect(renderToStaticMarkup(<Spelbok rum="r" oppen />)).not.toContain('Gissningar hittills')
})
