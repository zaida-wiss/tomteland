import { test, expect, type Page } from '@playwright/test'
import { violations, expectPlayers } from './helpers.js'
import { joinGame } from './intro.js'
import { jump } from './hopp.js'
import { expectNothingCut } from './inget-kapas.js'

// Ägaren 2026-12-27: lag bara när man är fler än tio, och då visar lagen samtidigt och TV:n visar båda.
test('elva spelare: två charader samtidigt på TV:n, och varje mobil vet sitt lag', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  test.setTimeout(150000)
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (let count = 1; count <= 11; count++) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, count)
    phones.push(phone)
  }
  await jump(tv, 'charades-play')

  await expect(tv.locator('.charad-lag section')).toHaveCount(2)
  for (const phone of phones) await expect(phone.getByText(/Du är med i [▲●] Lag [12]/)).toBeVisible()
  for (const size of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }]) {
    await tv.setViewportSize(size)
    await expectNothingCut(tv, `TV två charader ${size.height}p`)
  }
  expect(await violations(tv)).toEqual([])
  for (const phone of phones) await phone.close()
})
