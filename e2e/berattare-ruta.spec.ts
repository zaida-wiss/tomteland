import { test, expect } from '@playwright/test'
import { jump } from './hopp.js'
import { joinGame } from './intro.js'
import { expectPlayers } from './helpers.js'

// #582: glasrutan täcker aldrig text, bilder eller knappar i spelet, inte ens med många spelare, och går att läsa.
test('berättarens ruta täcker inget i spelet och har kontrast 4,5:1', async ({ browser, page: tv }) => {
  test.setTimeout(90000)
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (let count = 1; count <= 8; count++) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  const ruta = tv.locator('.narration-caption .transcript')
  for (const place of ['intro', 'charades-start', 'charades-play', 'charades-result', 'final'] as const) {
    await jump(tv, place, phones)
    // Efter minispelet säger berättaren inget: larmet har sin egen skärm efter Would you rather (#946).
    if (place === 'charades-result') {
      await expect(ruta).toHaveCount(0)
      continue
    }
    // Sagan är slut först när gissningarna är bedömda (#718). Under diskussionen säger berättaren inget.
    if (place === 'final') {
      await expect(tv.getByText('Diskussion.')).toBeVisible()
      await expect(ruta).toHaveCount(0)
      for (const name of ['Börja betänketiden', 'Avsluta slutgissningen']) {
        tv.once('dialog', dialog => void dialog.accept())
        await tv.getByRole('button', { name }).click()
      }
      // Ingen har gissat, så ingen har löst mysteriet: sagan är inte slut och berättaren säger inget (#312, #718).
      await expect(tv.getByText('Nu spelar vi ett minispel till.')).toBeVisible()
      await expect(ruta).toHaveCount(0)
      // Slutorden kommer när spelet avslutas.
      tv.once('dialog', dialog => void dialog.accept())
      await tv.getByRole('button', { name: 'Avsluta spelet' }).click()
    }
    await expect(ruta).toBeVisible()
    const covered = await ruta.evaluate(box => {
      const a = box.getBoundingClientRect()
      return [...document.querySelectorAll('main *')].filter(e => {
        // Det som ligger i en hopfälld ruta syns inte, fast det har mått (#1345).
        if (box.contains(e) || !e.checkVisibility() || e.closest('.narrator, .overgang') || !(e.matches('button, img, svg') || !e.children.length && e.textContent!.trim())) return false
        const r = e.getBoundingClientRect()
        return r.width > 1 && r.height > 1 && r.bottom > a.top + 1 && r.top < a.bottom - 1 && r.right > a.left && r.left < a.right
      }).map(e => e.tagName + ' ' + e.textContent!.slice(0, 40))
    })
    expect.soft(covered, place).toEqual([])
    // Glaset släpper igenom bakgrunden, så kontrasten mäts mot de verkliga bildpunkterna i rutan.
    await ruta.evaluate(e => { e.style.color = 'transparent' })
    const png = (await ruta.screenshot({ animations: 'disabled' })).toString('base64')
    await ruta.evaluate(e => { e.style.color = '' })
    const lowest = await tv.evaluate(async data => {
      const image = new Image()
      image.src = 'data:image/png;base64,' + data
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.width; canvas.height = image.height
      const c = canvas.getContext('2d')!
      c.drawImage(image, 0, 0)
      const lum = (r: number, g: number, b: number) => [r, g, b].map(v => v / 255)
        .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0)
      // Kanten är ljus med avsikt och räknas inte.
      const d = c.getImageData(12, 6, image.width - 24, image.height - 12).data
      let brightest = 0
      for (let i = 0; i < d.length; i += 4) brightest = Math.max(brightest, lum(d[i], d[i + 1], d[i + 2]))
      return (lum(255, 247, 219) + .05) / (brightest + .05)
    }, png)
    expect.soft(lowest, place).toBeGreaterThanOrEqual(4.5)
  }
  for (const phone of phones) await phone.close()
})
