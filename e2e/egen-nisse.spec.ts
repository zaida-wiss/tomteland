import { test, expect } from '@playwright/test'
import { joinGame } from './intro.js'
import { expectPlayers } from './helpers.js'

// #379: under introduktionen är den egna nissen minst halva skärmens höjd.
test('den egna nissen är minst halva skärmen under introduktionen, utan att något kapas', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const sizes = [{ width: 320, height: 568 }, { width: 390, height: 844 }]
  const phones = []
  for (const [index, viewport] of sizes.entries()) {
    const phone = await (await browser.newContext({ viewport, isMobile: true })).newPage()
    await joinGame(phone, url!)
    await expectPlayers(tv, index + 1)
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  for (const [index, phone] of phones.entries()) {
    await expect(phone.getByText('Titta på TV:n. Alven berättar.')).toBeVisible()
    const figure = phone.locator('.own .elf-portrait svg')
    const box = (await figure.boundingBox())!
    expect(box.height).toBeGreaterThanOrEqual(sizes[index].height / 2)
    await expect(figure).toBeInViewport({ ratio: 1 })
    await expect(phone.getByText('Titta på TV:n. Alven berättar.')).toBeInViewport({ ratio: 1 })
    expect(await phone.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(0)
    await phone.close()
  }
})
