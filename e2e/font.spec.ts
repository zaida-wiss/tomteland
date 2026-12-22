import { test, expect } from '@playwright/test'

// Lätt och lättläst: Lexend i löptext, Kalam (handskrivet) i rubriker och namn. Typsnitten följer med spelet.
test('lätt text med skrivstilskänsla i rubriker, utan externa typsnitt', async ({ page }) => {
  const outside: string[] = []
  page.on('request', request => { if (/fonts\.(googleapis|gstatic)/.test(request.url())) outside.push(request.url()) })
  await page.goto('/')
  const heading = page.getByRole('heading', { level: 1 })
  await expect(heading).toHaveCSS('font-family', /Kalam/)
  await expect(heading).toHaveCSS('font-weight', '400')
  await expect(page.locator('body')).toHaveCSS('font-family', /Lexend/)
  await expect(page.locator('body')).toHaveCSS('font-weight', '300')
  expect(await page.evaluate(async () => (await document.fonts.load('400 1em Kalam')).length)).toBeGreaterThan(0)
  expect(outside).toEqual([])
})
