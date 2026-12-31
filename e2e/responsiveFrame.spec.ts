import { test, expect } from '@playwright/test'
import { inPicture } from './scene.js'
import { joinGame } from './intro.js'
import { expectPlayers } from './helpers.js'

// #176–177: kontrollera TV:ns synliga innehåll, läsbarhet och tryckytor i webbläsaren.
test('TV-lobbyn håller inbjudan och spelstart åtskilda på TV och dator', async ({ page, browser }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const start = page.getByRole('button', { name: 'Hela spelet' })
  const number = page.getByTestId('number')
  await expect(number).toBeVisible()
  const url = await page.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2, 3, 4]) {
    const phone = await browser.newPage()
    phones.push(phone)
    await joinGame(phone, url!)
    await expectPlayers(page, count)
  }
  for (const [width, height] of [[960, 540], [820, 600], [1280, 720], [1920, 1080], [1024, 768]]) {
    await page.setViewportSize({ width, height })
    // Beslut 2026-12-22: allt följer lobbybilden, som visas hel. Inbjudan ligger på träskylten och alven står till vänster.
    const invite = await inPicture(page.locator('.invite'))
    expect(invite.left).toBeGreaterThanOrEqual(155)
    expect(invite.right).toBeLessThanOrEqual(425)
    expect(invite.top).toBeGreaterThanOrEqual(405)
    expect(invite.bottom).toBeLessThanOrEqual(610)
    const elf = await inPicture(page.getByRole('img', { name: 'Berättaren, en alv' }))
    expect(elf.left).toBeGreaterThanOrEqual(-1)
    expect(elf.right).toBeLessThanOrEqual(invite.left)
    // Kön står till höger om den bredare skylten (#1318).
    await expect.poll(async () => Math.min(...await Promise.all((await page.locator('.tv .elf:not(.in-portal) .elf-portrait').all()).map(async nisse => (await inPicture(nisse)).left)))).toBeGreaterThanOrEqual(invite.right)
    // Innehållet flyttas ner när spelarlistans höjd har mätts om, en bildruta efter storleksbytet.
    await expect.poll(async () => {
      const list = (await page.getByRole('list', { name: 'Spelare' }).boundingBox())!
      return (await start.boundingBox())!.y - list.y - list.height
    }, `spelstart under spelarlistan ${width}×${height}`).toBeGreaterThan(0)
    const play = (await start.boundingBox())!
    expect(play.x + play.width / 2).toBeCloseTo(width / 2, -1)
    await expect.poll(() => page.locator('.elf-portrait.full').evaluateAll((nisses, [right, bottom]) => nisses.every(nisse => {
      const box = nisse.getBoundingClientRect()
      return box.left >= 0 && box.right <= right! && box.bottom <= bottom!
    }), [width, height])).toBe(true)
    expect(await number.evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(Math.min(height, width * 9 / 16) / 40)
    expect(await start.evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgba(13, 32, 62, 0.2)')
    if (await start.isEnabled()) expect(await start.evaluate(el => getComputedStyle(el).borderTopColor)).toBe('rgb(62, 207, 110)')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
  for (const phone of phones) await phone.close()
})
