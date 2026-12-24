import { test, expect } from '@playwright/test'
import { joinGame } from './intro.js'

// Jargongvalet är pausat (se docs/SENARE.md). Spelet startar med barnvänlig ton utan att fråga.
test('förstasidan har inget jargongval och spelet startar ändå', async ({ browser, page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Starta spel', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Starta spelet' })).toBeVisible()
  await expect(page.getByLabel('Jargong')).toHaveCount(0)
  const invite = await page.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = await Promise.all([browser.newPage(), browser.newPage()])
  await Promise.all(phones.map(phone => joinGame(phone, invite!)))
  await page.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(page.getByTestId('phase')).toHaveText('Introduktion')
  for (const screen of [page, ...phones]) {
    await expect(screen.getByText(/^(Barnvänligt|Traditionellt|Busigt)$/)).toHaveCount(0)
  }
  await Promise.all(phones.map(phone => phone.close()))
})
