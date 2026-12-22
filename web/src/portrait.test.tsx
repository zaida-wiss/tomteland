import { expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { ElfPortrait } from './ElfPortrait'

// #204 – jämför ansiktets geometri utan dräkt, färg eller React-id.
it('ger 30 skilda illustrerade ansikten som består vid omritning', () => {
  const faces = () => Array.from({ length: 30 }, (_, i) => {
    const id = 'N' + String(i + 1).padStart(2, '0')
    const svg = renderToStaticMarkup(<ElfPortrait id={id}/>)
    return svg.match(/<g data-features=""[^>]*>(.*?)<\/g>/)?.[1]?.replace(/(fill|stroke)="[^"]+"/g, '')
  })
  const first = faces()
  expect(first.every(Boolean)).toBe(true)
  expect(new Set(first).size).toBe(30)
  expect(faces()).toEqual(first)
})
