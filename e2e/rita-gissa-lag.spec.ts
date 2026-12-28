import { test, expect, type Page } from '@playwright/test'
import { violations, expectPlayers } from './helpers.js'
import { joinGame } from './intro.js'
import { jump } from './hopp.js'
import { expectNothingCut } from './inget-kapas.js'

// Ägaren 2026-12-27: lag bara när man är fler än tio, och då ritar lagen samtidigt och TV:n visar båda.
test('elva spelare: två teckningar samtidigt på TV:n, och varje mobil vet sitt lag', async ({ browser, page: tv }) => {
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
  await jump(tv, 'drawing')

  await expect(tv.locator('.drawing-boards .drawing-board')).toHaveCount(2)
  const drawers: Page[] = []
  for (const phone of phones) if (await phone.getByRole('button', { name: 'Redo', exact: true }).isVisible()) drawers.push(phone)
  expect(drawers).toHaveLength(2)
  for (const drawer of drawers) await drawer.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(drawers[0]!.locator('.drawing-board[data-interactive]')).toBeVisible({ timeout: 20000 })
  for (const phone of phones) if (!drawers.includes(phone)) await expect(phone.getByText(/[▲●] Lag [12]/)).toBeVisible()

  for (const size of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }]) {
    await tv.setViewportSize(size)
    for (const board of await tv.locator('.drawing-boards .drawing-board').all()) {
      await expect.poll(() => board.evaluate(el => Math.ceil(el.getBoundingClientRect().bottom) - innerHeight), { message: `teckningen i ${size.height}p` }).toBeLessThanOrEqual(0)
    }
    await expectNothingCut(tv, `TV två lag ${size.height}p`)
  }
  expect(await violations(tv)).toEqual([])
  for (const phone of phones) await phone.close()
})
