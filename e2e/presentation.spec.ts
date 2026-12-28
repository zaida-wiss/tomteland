import { test, expect } from '@playwright/test'
import { expectPlayers } from './helpers.js'
import { joinGame } from './intro.js'
import { expectMobileFit } from './mobileFit.js'

// #1132: det inkopplade spelet, utan testläget med julcharader. Första minispelet presenteras och väntar på Redo.
test.use({ storageState: { cookies: [], origins: [] } })

test('Would you rather presenteras utan nedräkning och börjar när alla är redo', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  tv.once('dialog', dialog => void dialog.accept())
  await tv.getByRole('button', { name: 'Hoppa över introt' }).click()
  for (const screen of [tv, ...phones]) {
    await expect(screen.getByRole('heading', { name: 'Snart minispel' })).toBeVisible()
    await expect(screen.getByText(/^Would you rather\. Välj på mobilen/)).toBeVisible()
    await expect(screen.getByRole('timer')).toHaveCount(0)
    await expect(screen.getByText('Alven berättar')).toHaveCount(0)
  }
  await expect(tv.getByTestId('wyr-option-0')).toHaveCount(0)
  await expect(tv.getByRole('button', { name: 'Hoppa över introt' })).toHaveCount(0)
  await expectMobileFit(phones[0]!)
  for (const phone of phones) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(tv.getByTestId('wyr-option-0')).toBeVisible()
  for (const phone of phones) await phone.close()
})
