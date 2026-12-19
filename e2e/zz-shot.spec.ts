import { test } from '@playwright/test'
test('shot', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await page.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const p2 = await page.context().newPage(); await p2.setViewportSize({width:360,height:800}); await p2.goto(url!)
  await p2.waitForTimeout(500); await p2.screenshot({ path: '/tmp/x/shot.png' })
})
