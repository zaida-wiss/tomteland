import { test, expect } from '@playwright/test'
import { expectMobileFit } from './mobileFit.js'

// #354: startsidans text och knappar enligt målbilden.
test('startsidan har titeln, två knappar, hälsningen och bara ljud som småknapp', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tomteland')
  await expect(page.getByText(/Välj spel|Nytt spel|Gemensam skärm|Din privata vy/)).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Starta spel', exact: true })).toBeVisible()
  await expect(page.getByText('2–30 spelare · en TV · en mobil var')).toBeVisible()
  await expect(page.getByText('Välkomna till Tomteland. Slå er ner, så börjar mysteriet snart.')).toBeVisible()
  await expect(page.getByRole('button', { name: /Pausa|Hoppa över|Börja om|Avsluta/ })).toHaveCount(0)

  const how = page.getByRole('button', { name: 'Så spelar ni' })
  await expect(how).toHaveAttribute('aria-expanded', 'false')
  await how.click()
  await expect(how).toHaveAttribute('aria-expanded', 'true')
  for (const step of ['Titta tillsammans', 'Spela hemligt', 'Lös mysteriet']) await expect(page.getByText(step)).toBeVisible()
  await how.click()
  await expect(page.getByText('Lös mysteriet')).toBeHidden()

  await page.getByRole('button', { name: 'Ljud på. Tryck för att stänga av' }).click()
  await page.getByRole('button', { name: 'Starta spel', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Ljud av. Tryck för att slå på' })).toBeVisible()
})

for (const viewport of [{ width: 320, height: 568 }, { width: 430, height: 932 }]) {
  test('startsidan ryms utan skroll på mobilen ' + viewport.width, async ({ browser }) => {
    const phone = await browser.newPage({ viewport, isMobile: true })
    await phone.goto('/')
    await expectMobileFit(phone)
    await phone.getByRole('button', { name: 'Så spelar ni' }).click()
    await expectMobileFit(phone)
    await phone.close()
  })
}
