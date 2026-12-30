// #1317, ägaren 2026-12-30: man kan komma in som ny tomtenisse mitt i spelet.
import { test, expect } from '@playwright/test'
import { finishJoinSteps, joinGame } from './intro.js'
import { helaSpelet, violations } from './helpers.js'

test('en ny skannar mitt i spelet, väljer nisse och namn och är med från nästa steg', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = (await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!
  const phonePage = async () => (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage()
  const phones = [await phonePage(), await phonePage()]
  for (const phone of phones) await joinGame(phone, url)
  await helaSpelet(tv)
  await expect(tv.locator('.player-bar li')).toHaveCount(2)

  const late = await phonePage()
  await late.goto(url)
  await expect(late.getByRole('dialog', { name: 'Egen bild' })).toBeVisible()
  // Inget ur spelet syns innan man är med: inga symboler och inget att lämna.
  await expect(late.getByRole('button', { name: 'Lämna spelet' })).toHaveCount(0)
  await expect(late.getByRole('button', { name: 'Spelbok' })).toHaveCount(0)
  expect(await violations(late)).toEqual([])
  await finishJoinSteps(late, 'Robin')
  await expect(late.getByRole('button', { name: 'Lämna spelet', exact: true })).toBeVisible()
  await expect(tv.locator('.player-bar li')).toHaveCount(3)
  await expect(tv.locator('.player-bar')).toContainText('Robin')
  expect(await violations(late)).toEqual([])
  for (const each of [...phones, late]) await each.context().close()
})
