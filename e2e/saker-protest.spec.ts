import { test, expect, type Page } from '@playwright/test'
import { violations, expectPlayers } from './helpers.js'
import { jump } from './hopp.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'
import { joinGame } from './intro.js'

// Säker på det? (#536): en av dem som tittade protesterar efter Stopp, och de andra röstar.
test('en protest efter Stopp visar Protest pågår och avgörs av rösterna', async ({ browser, page: tv }) => {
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
  const start = actor.getByRole('button', { name: 'Starta klockan', exact: true })
  await expect(start).toBeVisible()
  // Protest går bara att prova med en utmaning som man stoppar själv.
  for (let tries = 0; tries < 20 && /hela vägen/.test(await actor.locator('.saker').innerText()); tries++) {
    const before = await tv.locator('.saker-text').innerText()
    tv.once('dialog', dialog => dialog.accept())
    await tv.getByRole('button', { name: 'Byt utmaning' }).click()
    await expect(tv.locator('.saker-text')).not.toHaveText(before)
    await expect(actor.locator('.saker-text')).toHaveText(await tv.locator('.saker-text').innerText())
  }
  await start.click()
  const stop = actor.getByRole('button', { name: 'Stopp', exact: true })
  await expect(stop).toHaveAttribute('aria-disabled', 'false')
  await stop.click()

  const protest = first.getByRole('button', { name: 'Protestera', exact: true })
  await expect(protest).toBeVisible()
  await expect(actor.getByRole('button', { name: 'Protestera' })).toHaveCount(0)
  for (const screen of [tv, first]) expect(await violations(screen)).toEqual([])
  await expectMobileFit(first)
  await expectNothingCut(tv, 'TV protesttid')
  await protest.click()

  await expect(tv.getByText('Protest pågår')).toBeVisible()
  const no = second.getByRole('button', { name: 'Inte klarad', exact: true })
  await expect(no).toBeVisible()
  for (const screen of [tv, second]) expect(await violations(screen)).toEqual([])
  await expectMobileFit(second)
  await expectNothingCut(tv, 'TV protest')
  await expectNothingCut(second, 'mobil protest')
  await no.click()
  await expect(tv.locator('.saker-resultat')).toContainText('Inte klarad')
  for (const phone of phones) await phone.close()
})
