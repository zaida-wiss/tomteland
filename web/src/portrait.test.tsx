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

// #1391: utan foto får pannluggen inte säga emot ledtrådarna om hår. Clementin (N18) och Järnek (N26) har inget hår som syns.
it('pannluggen har samma färg som håret på bilden, och saknas utan hår', () => {
  const lugg = (id: string) => renderToStaticMarkup(<ElfPortrait id={id}/>).match(/<path fill="(#\w+)" d="M-95 -100/)?.[1]
  expect([lugg('N18'), lugg('N26')]).toEqual([undefined, undefined])
  expect(lugg('N01')).toBe(lugg('N29'))
  expect(new Set([lugg('N01'), lugg('N04'), lugg('N02')]).size).toBe(3)
})
