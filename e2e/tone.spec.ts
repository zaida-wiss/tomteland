import { test, expect } from '@playwright/test'

// Gruppens val på TV:n ska gälla även en återansluten mobil.
test('gruppen väljer jargong i lobbyn och behåller den efter spelstart', async ({ browser, page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const tone = page.getByLabel('Jargong')
  await expect(tone).toBeVisible()
  await tone.selectOption({ label: 'Barnvänligt' })
  const invite = await page.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = await Promise.all([browser.newPage(), browser.newPage()])
  await Promise.all(phones.map(phone => phone.goto(invite!)))
  await page.getByRole('button', { name: 'Starta spelet' }).click()
  await expect(page.getByTestId('phase')).toHaveText('Introduktion')
  await phones[0].reload()
  for (const screen of [page, ...phones]) {
    await expect(screen.getByText('Barnvänligt', { exact: true })).toBeVisible()
    await expect(screen.getByLabel('Jargong')).toHaveCount(0)
  }
  await Promise.all(phones.map(phone => phone.close()))
})
