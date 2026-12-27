import { test, expect, type Browser, type Page } from '@playwright/test'
import { skipIntro, expectPlayers } from './helpers.js'
import { joinGame } from './intro.js'

// Ägaren 2026-12-27: ingen alv med grön bakgrund och ingen nedräkning före minispelet. Redo-knappen kommer direkt.
async function start(browser: Browser, tv: Page) {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (const count of [1, 2]) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  return phones
}

test('första rundan börjar direkt med redo-knappen, utan film och utan väntetid', async ({ browser, page: tv }) => {
  const [first] = await start(browser, tv)
  await tv.getByRole('button', { name: 'Hela spelet' }).click()
  await skipIntro(tv)
  await expect(tv.getByRole('heading', { name: 'Snart minispel' })).toBeVisible()
  await expect(first.getByRole('button', { name: 'Redo', exact: true })).toBeVisible()
  await expect(tv.locator('video.overgang')).toHaveCount(0)
  await expect(tv.getByRole('button', { name: 'Hoppa över väntetiden' })).toHaveCount(0)
  await expect(tv.getByRole('heading', { name: 'Före minispelet' })).toHaveCount(0)
})
