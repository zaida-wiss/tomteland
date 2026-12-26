import { test, expect, type Page, type Locator } from '@playwright/test'
import { joinGame } from './intro.js'
import { jump } from './hopp.js'
import { expectPlayers } from './helpers.js'

// #441: Spelbok och Gissa uppe till vänster (ägaren 2026-12-24), på samma plats hela spelet.
async function iHornet(button: Locator) {
  await expect(button).toBeVisible()
  const box = (await button.boundingBox())!
  expect(box.y).toBeLessThan(10)
  expect(box.x).toBeLessThan(110)
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(48)
}

test('Spelbok och Gissa ligger kvar i marginalen och gissningen går att öppna även medan något pågår', async ({ browser, page: tv }) => {
  test.slow()
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 320, height: 568 }, isMobile: true })
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  const phone = phones[0]
  const bok = phone.getByRole('button', { name: 'Spelbok', exact: true })
  const gissa = phone.getByRole('button', { name: /^Gissningar/ })
  const val = phone.getByRole('button', { name: 'Plats', exact: true })

  await jump(tv, 'charades-play')
  await iHornet(bok)
  await iHornet(gissa)
  await expect(gissa).toHaveAccessibleName('Gissningar. Öppnas efter sjätte minispelet')
  // Ägaren 2026-12-24: ”spelbok och gissa symbolerna ska endast vara i mobilen”.
  await expect(tv.locator('.invite-mini')).toBeVisible()
  await expect(tv.getByRole('img', { name: /^(Misstankar|Gissning|Spelbok|Gissningar)/ })).toHaveCount(0)
  await expect(tv.getByRole('button', { name: /^(Spelbok|Gissningar)/ })).toHaveCount(0)

  await jump(tv, 'guess', phones)
  await iHornet(gissa)
  // Grön kant tills spelaren har tittat.
  await expect(gissa).toHaveAccessibleName('Gissningar. Gissningen har öppnat')
  await expect(gissa).toHaveCSS('border-top-color', 'rgb(62, 207, 110)')
  await expect(gissa).toHaveCSS('border-top-width', '3px')
  await gissa.click()
  await expect(gissa).toHaveAccessibleName('Gissningar')
  await expect(val).toBeVisible()
  // Bara en av dem är öppen åt gången.
  await bok.click()
  await expect(phone.getByLabel('Mina anteckningar')).toBeVisible()
  await expect(val).toBeHidden()
  await gissa.click()
  await expect(val).toBeVisible()
  await expect(phone.getByLabel('Mina anteckningar')).toBeHidden()
  await gissa.click()
  await expect(val).toBeHidden()

  // Förberedelsen och det pågående minispelet i runda 8.
  tv.on('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över väntetiden' }).click()
  // Auktionen (#491). Dialogen godtas redan av lyssnaren ovan.
  await tv.getByRole('button', { name: 'Hoppa över auktionen' }).click()
  for (const screen of phones) await screen.getByRole('button', { name: 'Klar', exact: true }).click()
  await phone.getByRole('button', { name: 'Nästa', exact: true }).click()
  await expect(phone.getByTestId('phase')).toHaveText('Runda 8')
  const redo = phone.getByRole('button', { name: 'Redo', exact: true })
  await expect(tv.getByRole('button', { name: 'Hoppa över väntetiden' })).toBeVisible()
  await gissa.click()
  await expect(val).toBeVisible()
  await gissa.click()
  await tv.getByRole('button', { name: 'Hoppa över väntetiden' }).click()
  await expect(redo).toBeVisible()
  await gissa.click()
  await expect(val).toBeVisible()
  await gissa.click()
  for (const screen of phones) await screen.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(tv.getByRole('button', { name: 'Hoppa över minispelet' })).toBeVisible()
  await iHornet(bok)
  await gissa.click()
  await expect(val).toBeVisible()
  for (const screen of phones) await screen.close()
})
