import { test, expect } from '@playwright/test'
import { violations, expectPlayers, redoRound } from './helpers.js'
import { jump } from './hopp.js'
import { joinGame } from './intro.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'

// Sorteringskampen (#518): alla förbereder sig och startar samtidigt, var och en stoppar sin egen tid, och TV:n visar allas tider.
test('alla startar tillsammans och stoppar var för sig, och bara TV:n visar alla tider', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  // Förberedelsen är en minut och nedräkningen tio sekunder.
  test.setTimeout(150000)
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2, 3]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  const [first, second] = phones
  const stop = (phone: typeof first) => phone.getByRole('button', { name: 'Stopp', exact: true })
  await jump(tv, 'sorting')

  await expect(tv.getByText('Flytta två bollar samtidigt, en i varje hand')).toBeVisible()
  await expect(stop(first)).toBeDisabled()
  // #521: valet syns på mobilen, och namnet går att dra till en annan plats i startordningen.
  await expect(first.getByText('Alla tävlar samtidigt.')).toBeVisible()
  const rows = tv.getByRole('list', { name: 'Startordning' }).getByRole('listitem')
  const nameIn = (index: number) => rows.nth(index).locator('.sorteringskampen-dra')
  const top = await nameIn(0).innerText()
  await nameIn(0).dragTo(rows.nth(2))
  await expect(nameIn(2)).toHaveText(top)
  await expectMobileFit(first)
  for (const screen of [tv, first]) expect(await violations(screen)).toEqual([])
  await expectNothingCut(tv, 'TV förberedelse')

  await expect(tv.getByText('Vänd mobilen med baksidan uppåt.')).toBeVisible({ timeout: 70000 })
  await expect(stop(first)).toBeEnabled({ timeout: 20000 })
  await expect(first.getByRole('list', { name: 'Tider' })).toHaveCount(0)
  await expectNothingCut(tv, 'TV tävling')
  await expect(tv.getByRole('list', { name: 'Tider' }).getByRole('listitem')).toHaveCount(3)

  await stop(first).click()
  await expect(first.getByRole('status').filter({ hasText: 'Du har stoppat' })).toBeVisible()
  await expect(stop(first)).toHaveCount(0)
  await expect(tv.getByRole('list', { name: 'Tider' }).locator('li').filter({ hasText: /\d:\d\d,\d/ })).toHaveCount(1)

  await stop(second).click()
  await expect(tv.getByRole('list', { name: 'Tider' }).locator('li').filter({ hasText: /\d:\d\d,\d/ })).toHaveCount(2)
  for (const screen of [tv, first, second]) expect(await violations(screen)).toEqual([])

  // Den tredje mobilen går offline: tiden fortsätter på TV:n, och den stoppas där.
  await phones[2].context().close()
  await expectNothingCut(tv, 'TV en kvar')
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: /^Stoppa tiden för / }).click()
  await expect(tv.getByRole('list', { name: 'Tider' }).locator('li').filter({ hasText: /\d:\d\d,\d/ })).toHaveCount(3)
})

// #522: en ogiltigförklarad spelare börjar om, och de andras tider står kvar.
test('TV:n låter en spelare börja om efter ett val till', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  test.setTimeout(240000)
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: import('@playwright/test').Page[] = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await jump(tv, 'sorting')
  const stop = (index: number) => phones[index].getByRole('button', { name: 'Stopp', exact: true })
  await expect(stop(0)).toBeEnabled({ timeout: 90000 })
  await stop(0).click()

  await tv.getByRole('button', { name: /^Låt .* börja om$/ }).last().click()
  expect(await violations(tv)).toEqual([])
  await expectNothingCut(tv, 'TV omstart')
  await tv.getByRole('button', { name: 'Avbryt', exact: true }).click()
  await expect(tv.getByRole('button', { name: 'Ja, börja om' })).toHaveCount(0)

  const second = tv.getByRole('list', { name: 'Tider' }).getByRole('listitem').filter({ hasText: 'pågår' })
  await second.getByRole('button', { name: /börja om$/ }).click()
  await second.getByRole('button', { name: 'Ja, börja om' }).click()
  await redoRound(tv, phones, 2, 2)
  await expect(tv.getByText('Omgång 2 av 2')).toBeVisible()
  await expect(phones[0].getByText(/Du har stoppat på/)).toBeVisible()

  await expect(stop(1)).toBeEnabled({ timeout: 90000 })
  await stop(1).click()
  await expect(tv.getByRole('list', { name: 'Tider' }).getByRole('listitem').filter({ hasText: 'tomtepengar' })).toHaveCount(2)
})
