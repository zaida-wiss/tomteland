import { expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { Misstankslista } from './Misstankslista'

// #575: listan vet inte att raderna är nissar. Den får bara namn, bild och grad, och visar högst misstanke överst.
// Grad 0 är nedfälld: raden blir utgråad och hamnar längst ner, men märkena finns kvar.
const poster = [
  { id: 'a', namn: 'Bo', grad: 3 },
  { id: 'b', namn: 'Ada', grad: 0 },
  { id: 'c', namn: 'Cia', grad: 5 }
]

it('raderna är i ordning efter grad, med nedfällda längst ner', () => {
  const html = renderToStaticMarkup(<Misstankslista poster={poster} onSatt={() => {}} />)
  const ordning = [...html.matchAll(/data-rad="([a-c])"/g)].map(m => m[1])
  expect(ordning).toEqual(['c', 'a', 'b'])
})

it('en nedfälld rad är markerad och utgråad men namnet och märkena finns kvar', () => {
  const html = renderToStaticMarkup(<Misstankslista poster={poster} onSatt={() => {}} />)
  expect(html).toMatch(/data-rad="b"[^>]*data-fri="true"/)
  expect(html).toContain('Ada')
  expect(html).toContain('aria-label="Misstankegrad 1"')
  expect(html).toContain('aria-label="Misstankegrad 5"')
})

// Ägarens skiss 2026-12-31 (#1394): fem punkter på en linje, och en större kula där graden är. Ersätter fyllda märken.
it('varje rad har fem märken, och graden syns som en kula på sin plats, inte bara som färg', () => {
  for (const grad of [1, 2, 3, 4, 5]) {
    const html = renderToStaticMarkup(<Misstankslista poster={[{ id: 'a', namn: 'Bo', grad }]} onSatt={() => {}} />)
    const marken = [...html.matchAll(/aria-label="Misstankegrad \d" aria-pressed="(true|false)"[^>]*><span class="misstankar-(kula|punkt)"/g)]
    expect(marken.map(m => m[2])).toEqual([1, 2, 3, 4, 5].map(n => n === grad ? 'kula' : 'punkt'))
    expect(marken.map(m => m[1])).toEqual([1, 2, 3, 4, 5].map(n => String(n === grad)))
  }
  expect(renderToStaticMarkup(<Misstankslista poster={[{ id: 'a', namn: 'Bo', grad: 0 }]} onSatt={() => {}} />)).not.toContain('misstankar-kula')
  const css = readFileSync(new URL('./spelbok.css', import.meta.url), 'utf8')
  const storlek = (del: string) => Number(css.match(new RegExp(`\\.misstankar-${del} \\{ width: ([\\d.]+)rem`))![1])
  expect(storlek('kula')).toBeGreaterThanOrEqual(2 * storlek('punkt'))
})

it('en nedfällning är en symbol med tillgängligt namn, och den är nedtryckt vid grad 0', () => {
  const html = renderToStaticMarkup(<Misstankslista poster={poster} onSatt={() => {}} />)
  expect(html).toMatch(/aria-label="Fri från misstanke"[^>]*aria-pressed="true"/)
  expect(html).toMatch(/aria-label="Fri från misstanke"[^>]*aria-pressed="false"/)
})

it('en bild visas stor när man trycker på den, och knappen har ett tillgängligt namn', () => {
  const html = renderToStaticMarkup(<Misstankslista poster={[{ id: 'a', namn: 'Bo', grad: 3, bild: <span>bild</span> }]} onSatt={() => {}} />)
  expect(html).toContain('aria-label="Visa Bo stort"')
})

// Beslut 2026-12-24 (#684): samma listdesign som i gissningen, i alla fyra kategorier.
it('varje rad har samma ljudknapp som i gissningens lista', () => {
  vi.stubGlobal('window', { speechSynthesis: {} })
  vi.stubGlobal('SpeechSynthesisUtterance', class {})
  const html = renderToStaticMarkup(<Misstankslista poster={poster} onSatt={() => {}} />)
  vi.unstubAllGlobals()
  for (const { namn } of poster) expect(html).toMatch(new RegExp(`class="valslista-lyssna"[^>]*aria-label="Lyssna på ${namn}"`))
})

it('bilder och alla tryckytor i listan är minst 48 px', () => {
  const css = readFileSync(new URL('./spelbok.css', import.meta.url), 'utf8')
  const mobil = readFileSync(new URL('./mobile.css', import.meta.url), 'utf8')
  const regel = (väljare: string) => css.match(new RegExp(väljare.replace(/\./g, '\\.') + '\\s*\\{([^}]*)\\}'))?.[1] ?? ''
  expect(regel('.misstankar-bild')).toMatch(/width:\s*48px/)
  for (const väljare of ['.misstankar-falla', '.misstankar-markor button', '.misstankar-tillbaka']) {
    expect(regel(väljare)).toMatch(/min-height:\s*48px/)
  }
  // Mobilreglerna får inte göra något i listan mindre.
  const mindre = [...mobil.matchAll(/(\.misstankar[^{\n]*)\{([^}]*)\}/g)]
    .filter(([, , r]) => /(width|height):\s*([0-3]?\d|4[0-7])px|width:\s*[0-2](\.\d+)?rem/.test(r))
  expect(mindre.map(m => m[1].trim())).toEqual([])
})

// #685: varje nisse kan fällas ut, även den som inte längre är misstänkt. Infälld från början.
it('rader med framkommet har en infälld utfällningsknapp, även den nedfällda', () => {
  const html = renderToStaticMarkup(<Misstankslista poster={poster.map(p => ({ ...p, framkommet: [{ text: 'Hemlis' }] }))} onSatt={() => {}} />)
  for (const { namn } of poster) expect(html).toContain(`aria-label="Vad som framkommit om ${namn}"`)
  expect(html.match(/aria-expanded="false"/g)).toHaveLength(3)
  expect(html).not.toContain('Hemlis')
})

it('rader utan framkommet, som inte är nissar, har ingen utfällningsknapp', () => {
  expect(renderToStaticMarkup(<Misstankslista poster={poster} onSatt={() => {}} />)).not.toContain('aria-expanded')
})
