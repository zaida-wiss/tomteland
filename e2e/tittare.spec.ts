import { mkdirSync } from 'node:fs'
import { test, expect } from '@playwright/test'
import { joinGame } from './intro.js'
import { expectPlayers, helaSpelet } from './helpers.js'
import { fyll } from './manga.js'
import { jump } from './hopp.js'

// #994: den som är på distans ser TV:n via en länk, men kan inte styra.
const bilder = process.env.SKARMBILDER
const bild = async (page: import('@playwright/test').Page, namn: string) => {
  if (!bilder) return
  mkdirSync(bilder, { recursive: true })
  await page.screenshot({ path: `${bilder}/${namn}.png` })
}

test('tittarlänken visar TV:n live utan värdknappar och utan att räknas som spelare', async ({ browser, page: tv }) => {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const join = new URL((await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!, tv.url()).href
  const link = tv.getByRole('link', { name: 'Titta på distans' })
  const href = (await link.getAttribute('href'))!
  expect(href).not.toContain(new URL(tv.url()).searchParams.get('tv')!)

  // Ett tryck kopierar länken och lämnar aldrig TV:n.
  await tv.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await link.click()
  await expect(tv.getByRole('link', { name: 'Länken är kopierad' })).toBeVisible()
  expect(await tv.evaluate(() => navigator.clipboard.readText())).toBe(href)

  const viewer = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage()
  await viewer.goto(href)
  await expect(viewer.getByRole('heading', { name: 'Välkommen till Tomteland' })).toBeVisible()
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await joinGame(phone, join, `Spelare ${count}`)
    phones.push(phone)
    await expectPlayers(tv, count)
  }
  await expect(viewer.locator('.player-bar li')).toHaveCount(2)
  await expect(viewer.getByRole('button', { name: 'Hela spelet' })).toHaveCount(0)
  await bild(tv, 'lobby-tv')
  await bild(viewer, 'lobby-tittare')

  await helaSpelet(tv)
  await expect(viewer.getByTestId('phase')).toHaveText('Introduktion')
  await expect(viewer.getByRole('button', { name: /^Ljud/ })).toHaveCount(1)
  for (const name of ['Pausa spelet', 'Hoppa över introt', 'Börja om spelet', 'Avsluta spelet']) {
    await expect(tv.getByRole('button', { name })).toHaveCount(1)
    await expect(viewer.getByRole('button', { name })).toHaveCount(0)
  }
  // Tittaren har inte tagit över TV:n.
  await expect(tv.getByText('En annan flik har tagit över')).toHaveCount(0)

  // Laddas länken om är tittaren tillbaka.
  await viewer.reload()
  await expect(viewer.locator('.player-bar li')).toHaveCount(2)
  await viewer.context().close()
  for (const phone of phones) await phone.close()
})

for (const [width, height] of [[960, 540], [1280, 720], [1920, 1080]] as const) {
  test(`skylten med större kod ryms med 30 spelare, ${width}×${height}`, async ({ page: tv }) => {
    await tv.setViewportSize({ width, height })
    await tv.goto('/')
    await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const spelare = await fyll(tv, Array.from({ length: 30 }, (_, i) => `Nisse ${i + 1}`))
    await expect(tv.locator('.player-bar > li')).toHaveCount(30)
    await bild(tv, `lobby-30-${width}`)
    await jump(tv, 'charades-start')
    const mini = tv.locator('.invite-mini')
    await mini.locator('p:last-of-type').evaluate(p => { p.textContent = 'tomteland-dev.vercel.app' })
    await expect(async () => {
      const skylt = (await mini.boundingBox())!, qr = (await mini.locator('> svg').boundingBox())!
      // 6,5 rem följer TV:ns textstorlek: 78 px på 960 × 540 och minst 104 px på 1280 × 720 (#1318, förut 5,5 rem).
      expect(qr.width).toBeGreaterThanOrEqual(await tv.evaluate(() => 6.5 * parseFloat(getComputedStyle(document.documentElement).fontSize) - .5))
      for (const text of [tv.getByTestId('number'), mini.getByRole('link', { name: 'Gå med' }), mini.getByRole('link', { name: 'Titta på distans' })]) {
        const t = (await text.boundingBox())!
        expect(t.x).toBeGreaterThanOrEqual(qr.x + qr.width - 1)
        expect(t.x + t.width).toBeLessThanOrEqual(skylt.x + skylt.width + 1)
        expect(t.y + t.height).toBeLessThanOrEqual(skylt.y + skylt.height + 1)
      }
      const badge = (await tv.locator('.frame-badge').boundingBox())!
      expect(skylt.y + skylt.height).toBeLessThanOrEqual(badge.y)
      for (const kort of await tv.locator('.player-bar > li').all()) {
        const ruta = (await kort.boundingBox())!
        expect(skylt.x + skylt.width <= ruta.x + 1 || skylt.y + skylt.height <= ruta.y).toBe(true)
      }
    }).toPass({ timeout: 5000 })
    await bild(tv, `spel-30-${width}`)
    for (const socket of spelare) socket.disconnect()
  })
}
