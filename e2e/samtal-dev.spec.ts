import { test, expect } from '@playwright/test'
import { expectMobileFit } from './mobileFit.js'

// #323: samtalsskärmen ryms utan skroll på liten skärm. Körs mot utvecklingsservern (playwright.samtal.config.ts),
// eftersom vyn bara finns i utvecklingsbygget.
for (const height of [568, 300]) {
  test(`samtalsskärmen ryms utan skroll på 320 × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height })
    await page.goto('/?samtal')
    await expect(page.getByRole('heading', { name: 'Anonym Nisse ringer' })).toBeVisible()
    await expectMobileFit(page)
    await page.getByRole('button', { name: 'Svara' }).click()
    await expect(page.getByRole('button', { name: 'Redo', exact: true })).toBeVisible({ timeout: 6000 })
    await expectMobileFit(page)
    await page.getByRole('button', { name: 'Redo', exact: true }).click()
    await expect(page.getByText('Titta under bordet i bageriet.')).toBeVisible()
    await expectMobileFit(page)
  })
}
