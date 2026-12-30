import { test, expect, type Page } from '@playwright/test'
import { violations, expectPlayers } from './helpers.js'
import { jump } from './hopp.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'
import { joinGame } from './intro.js'

// Säker på det? (#1095): efter Stopp röstar de som tittade, och majoriteten avgör.
test('efter Stopp röstar de andra, och majoriteten avgör', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  test.slow()
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (const count of [1, 2, 3]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  const [actor, first, second] = phones as [Page, Page, Page]
  await jump(tv, 'bet')
  for (const phone of [first, second]) await phone.getByRole('button', { name: 'Avstå', exact: true }).click()
  // #1262: en vuxens klocka går igång av sig själv.
  await expect(actor.getByText('Klockan startar av sig själv')).toBeVisible()
  const stop = actor.getByRole('button', { name: /^(Stopp|Jag missade)$/ })
  await expect(stop).toHaveAttribute('aria-disabled', 'false', { timeout: 15000 })
  await stop.click()

  const no = first.getByRole('button', { name: 'Inte klarad', exact: true })
  await expect(no).toBeVisible()
  await expect(actor.getByRole('button', { name: /klarad/i })).toHaveCount(0)
  await expect(tv.getByText('2 röster saknas')).toBeVisible()
  for (const screen of [tv, first, actor]) expect(await violations(screen)).toEqual([])
  for (const phone of phones) await expectMobileFit(phone)
  await expectNothingCut(tv, 'TV omröstning')
  await expectNothingCut(first, 'mobil omröstning')
  await no.click()
  await expect(first.getByText('Din röst är inskickad')).toBeVisible()
  await expect(tv.getByText('1 röst saknas')).toBeVisible()
  await expectNothingCut(first, 'mobil efter rösten')
  await second.getByRole('button', { name: 'Inte klarad', exact: true }).click()
  await expect(tv.locator('.saker-resultat')).toContainText('Inte klarad')
  for (const phone of phones) await phone.close()
})
