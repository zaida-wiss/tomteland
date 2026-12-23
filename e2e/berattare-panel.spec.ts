import { test, expect } from '@playwright/test'
import { fyll } from './manga.js'
import { skipIntro } from './helpers.js'

// #568: berättarens text får aldrig gå in i spelarlistan på TV:n. Riktigt flöde till runda 2, utan devJump:
// spelare går med, spelet startas, introt hoppas över i TV:ns UI. Rutan mäts medan den syns.
for (const count of [2, 30]) {
  test(`berättarens ruta överlappar inte spelarlistan i runda 2 med ${count} spelare på 1280×720`, async ({ browser, page: tv }) => {
    test.setTimeout(120000)
    await tv.setViewportSize({ width: 1280, height: 720 })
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
    expect(Math.max(intro.worst, runda.worst), `överlapp i px med ${count} spelare`).toBe(0)
    for (const s of spelare) s.close()
  })
}

// Mäter medan rutan syns: största överlapp i pixlar under ungefär tio sekunder.
async function mata(tv: import('@playwright/test').Page) {
  {
    let worst = 0
    let seen = 0
    for (let i = 0; i < 100; i++) {
      const overlap = await tv.evaluate(() => {
        const box = document.querySelector('.narration-caption')
        const panel = document.querySelector('.player-bar')
        if (!box || !panel) return null
        const a = box.getBoundingClientRect(), b = panel.getBoundingClientRect()
        return Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)) * Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) > 0
          ? Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) : 0
      })
      if (overlap !== null) seen++
      worst = Math.max(worst, overlap ?? 0)
      await tv.waitForTimeout(100)
    }
    return { worst, seen }
  }
}
