import { test, expect } from '@playwright/test'

// #176–177: kontrollera TV:ns synliga innehåll, läsbarhet och tryckytor i webbläsaren.
test('TV-lobbyn håller inbjudan och spelstart åtskilda på TV och dator', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const start = page.getByRole('button', { name: 'Starta spelet' })
  const number = page.getByTestId('number')
  await expect(number).toBeVisible()
  for (const [width, height] of [[1280, 720], [1920, 1080], [1024, 768]]) {
    await page.setViewportSize({ width, height })
    const join = await page.getByRole('img', { name: 'QR-kod för att gå med' }).boundingBox()
    const play = await start.boundingBox()
    expect(play!.y + play!.height).toBeLessThan(join!.y)
    expect(await number.evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(height / 40)
    expect(await start.evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(255, 211, 107)')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
})
