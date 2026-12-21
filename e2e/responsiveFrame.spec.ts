import { test, expect } from '@playwright/test'

// #176–177: kontrollera TV:ns synliga innehåll, läsbarhet och tryckytor i webbläsaren.
test('TV-lobbyn håller inbjudan och spelstart åtskilda på TV och dator', async ({ page, browser }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const start = page.getByRole('button', { name: 'Starta spelet' })
  const number = page.getByTestId('number')
  await expect(number).toBeVisible()
  const url = await page.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2, 3, 4]) {
    const phone = await browser.newPage()
    phones.push(phone)
    await phone.goto(url!)
    await expect(page.getByTestId('players')).toHaveText(String(count))
  }
  for (const [width, height] of [[960, 540], [820, 600], [1280, 720], [1920, 1080], [1024, 768]]) {
    await page.setViewportSize({ width, height })
    const panel = await page.locator('.panel').boundingBox()
    const invite = await page.locator('.invite').boundingBox()
    const players = await page.getByRole('list', { name: 'Spelare' }).boundingBox()
    expect(panel!.y).toBeGreaterThan(players!.y + players!.height)
    const controls = await page.locator('.host-bar').boundingBox()
    expect(panel!.y).toBeGreaterThan(controls!.y + controls!.height)
    expect(panel!.y + panel!.height).toBeLessThan(invite!.y)
    expect(invite!.y + invite!.height).toBeLessThanOrEqual(height)
    expect(invite!.x + invite!.width / 2).toBeCloseTo(width / 2, 0)
    const join = await page.getByRole('img', { name: 'QR-kod för att gå med' }).boundingBox()
    const play = await start.boundingBox()
    expect(play!.y + play!.height).toBeLessThan(join!.y)
    expect(await number.evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(height / 40)
    expect(await start.evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(255, 211, 107)')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
  for (const phone of phones) await phone.close()
})
