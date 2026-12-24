import { test, expect, type Page } from '@playwright/test'
import { fyll } from './manga.js'
import { skipIntro } from './helpers.js'

// #568: berättarens ruta får aldrig täcka spelarlistan eller innehållet i spelytan på TV:n. Riktigt flöde till runda 2,
// utan devJump: spelare går med, spelet startas, introt hoppas över i TV:ns UI. Rutan mäts medan den syns.
for (const [width, height] of [[1280, 720], [1920, 1080]] as const) for (const count of [2, 30]) {
  test(`berättarens ruta täcker inget i runda 2 med ${count} spelare på ${width}×${height}`, async ({ page: tv }) => {
    test.setTimeout(120000)
    await tv.setViewportSize({ width, height })
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const spelare = await fyll(tv, Array.from({ length: count }, () => undefined))
    await tv.getByRole('button', { name: 'Starta spelet' }).click()
    await expect(tv.getByTestId('phase')).toHaveText('Introduktion')
    const intro = await mata(tv)
    await skipIntro(tv)
    await expect(tv.getByTestId('phase')).toHaveText('Runda 2')
    const runda = await mata(tv)
    expect(intro.seen + runda.seen, 'rutan syntes inte under mätningen').toBeGreaterThan(0)
    expect(intro.tacks.concat(runda.tacks), `täckt innehåll med ${count} spelare på ${width}×${height}`).toEqual([])
    expect(Math.max(intro.worst, runda.worst), `överlapp med spelarlistan i px med ${count} spelare på ${width}×${height}`).toBe(0)
    for (const s of spelare) s.close()
  })
}

// Mäter ungefär tio sekunder medan rutan kan synas: överlapp med spelarlistan och täckt innehåll i spelytan.
async function mata(tv: Page) {
  let worst = 0
  let seen = 0
  const tacks = new Set<string>()
  for (let i = 0; i < 100; i++) {
    const sample = await tv.evaluate(() => {
      const box = document.querySelector('.narration-caption .transcript')
      const panel = document.querySelector('.player-bar')
      if (!box || !panel) return null
      const a = box.getBoundingClientRect(), b = panel.getBoundingClientRect()
      const overlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
      // Klippt av en förälder med overflow (t.ex. dold bakom spelytans kant) syns inte, även om den ligger under rutan.
      const klippt = (e: Element) => { const r = e.getBoundingClientRect(); for (let p = e.parentElement; p; p = p.parentElement) { const cs = getComputedStyle(p); if (cs.overflow !== 'visible' || cs.overflowY !== 'visible') { const pr = p.getBoundingClientRect(); if (r.bottom <= pr.top || r.top >= pr.bottom || r.right <= pr.left || r.left >= pr.right) return true } } return false }
      const covered = [...document.querySelectorAll('main *')].filter(e => {
        if (klippt(e)) return false
        if (box.contains(e) || e.closest('.narrator, .overgang, .narration-caption, .player-bar') || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || !(e.matches('button, img, svg') || !e.children.length && e.textContent!.trim())) return false
        const r = e.getBoundingClientRect()
        return r.width > 1 && r.height > 1 && r.bottom > a.top + 1 && r.top < a.bottom - 1 && r.right > a.left && r.left < a.right
      }).map(e => { const r = e.getBoundingClientRect(); return e.tagName + '.' + String((e as SVGElement).className?.baseVal ?? e.className) + ' in [' + (() => { const c: string[] = []; let x: Element | null = e.parentElement; for (let k = 0; k < 5 && x; k++, x = x.parentElement) c.push(x.tagName + '.' + String((x as SVGElement).className?.baseVal ?? x.className)); return c.join(' < ') })() + '] "' + e.textContent!.slice(0, 30) + '" top=' + Math.round(r.top) + ' left=' + Math.round(r.left) + ' box=' + Math.round(a.top) })
      return { overlap: Math.max(0, overlap), covered }
    })
    if (sample) {
      seen++
      worst = Math.max(worst, sample.overlap)
      sample.covered.forEach(c => tacks.add(c))
    }
    await tv.waitForTimeout(100)
  }
  return { worst, seen, tacks: [...tacks] }
}
