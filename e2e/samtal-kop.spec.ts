import { test, expect } from '@playwright/test'
import { violations } from './helpers.js'
import { jump } from './hopp.js'
import { expectMobileFit } from './mobileFit.js'
import { joinGame } from './intro.js'

// #217: köp i detektivläget på en liten mobil. Bara köparen får samtalet, och allt ryms utan skroll.
test('köparen ser priset, väljer en bybo, avvisas, rings upp och får ledtråden', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  test.slow()
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
    await joinGame(phone, url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  const [buyer, other] = phones
  await jump(tv, 'call')

  const shop = buyer.getByRole('button', { name: 'Köp ett samtal · 50 tomtepengar' })
  await expectMobileFit(buyer)
  await shop.click()
  const villagers = buyer.getByRole('group', { name: 'Bybor' }).getByRole('button')
  await expect(villagers).toHaveCount(30)
  await villagers.nth(7).click()
  const ring = buyer.getByRole('button', { name: /^Ring / })
  await expect(ring).toBeInViewport()
  expect(await violations(buyer)).toEqual([])
  await ring.dblclick()

  await expect(buyer.getByText('Jag är upptagen, kan jag ringa upp om en stund?')).toBeVisible()
  await expectMobileFit(buyer)
  await buyer.getByRole('button', { name: 'Svara' }).click({ timeout: 12000 })
  await expect(buyer.getByText(/^Provledtråd/)).toBeVisible({ timeout: 6000 })
  await expectMobileFit(buyer)
  expect(await violations(buyer)).toEqual([])
  await expect(other.getByRole('dialog')).toHaveCount(0)
  await expect(other.getByText(/Provledtråd|Jag är upptagen/)).toHaveCount(0)
  await buyer.getByRole('button', { name: 'Lägg på' }).click()
  await expect(buyer.getByText(/^Provledtråd/)).toHaveCount(0)
  // Ett köp per plats.
  await expect(shop).toHaveCount(0)
  for (const phone of phones) await phone.close()
})

// Efter minispelet ligger resultatet också på skärmen. Utan pengar är knappen avstängd och saldot står under.
test('för lågt saldo stoppar köpet, och efter minispelet ryms allt utan skroll', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  test.slow()
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2, 3, 4]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
    await joinGame(phone, url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  await jump(tv, 'charades-result')
  for (const phone of phones) {
    await expect(phone.getByRole('button', { name: /Köp ett samtal/ })).toBeDisabled()
    await expect(phone.getByText('Du har 0 tomtepengar.')).toBeVisible()
    await expectMobileFit(phone)
  }
  await phones[0].screenshot({ path: process.env.SHOT ?? 'test-results/samtal-efter.png' })
  for (const phone of phones) await phone.close()
})
