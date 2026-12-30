import { test, expect } from '@playwright/test'
import { joinGame } from './intro.js'
import { expectPlayers, violations } from './helpers.js'

// #1277: Hela spelet börjar med att välja bland 30 mysterier, och det valda syns för alla före start.
const shots = process.env.SHOTS

for (const [width, height] of [[1280, 720], [1920, 1080]] as const) {
  test(`alla mysterier ryms på TV ${width}×${height}, och valet går att byta`, async ({ page, browser }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await page.getByRole('button', { name: 'Starta spel', exact: true }).click()
    const invite = (await page.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!
    const phones = await Promise.all([browser.newPage({ viewport: { width: 390, height: 844 } }), browser.newPage()])
    for (const [index, phone] of phones.entries()) {
      await joinGame(phone, invite)
      await expectPlayers(page, index + 1)
    }
    await page.getByRole('button', { name: 'Hela spelet' }).click()
    const dialog = page.getByRole('dialog', { name: 'Välj mysterium' })
    const choices = dialog.getByRole('listitem').getByRole('button')
    await expect(choices).toHaveCount(30)
    for (const choice of await choices.all()) await expect(choice).toBeInViewport({ ratio: 1 })
    expect(await violations(page)).toEqual([])
    if (shots) await page.screenshot({ path: `${shots}/tv-${width}-lista.png` })
    await choices.filter({ hasText: 'Det tysta gökuret' }).click()
    await expect(dialog.getByRole('heading', { name: 'Det tysta gökuret' })).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Starta', exact: true })).toBeInViewport({ ratio: 1 })
    expect(await violations(page)).toEqual([])
    if (shots) {
      await page.screenshot({ path: `${shots}/tv-${width}-valt.png` })
      await phones[0]!.screenshot({ path: `${shots}/mobil-medan-tv-valjer.png` })
      await page.setViewportSize({ width: 390, height: 844 })
      await page.screenshot({ path: `${shots}/tv-pa-mobilskarm-valt.png` })
      await page.setViewportSize({ width, height })
    }
    await dialog.getByRole('button', { name: 'Byt mysterium' }).click()
    await expect(choices).toHaveCount(30)
    await Promise.all(phones.map(phone => phone.close()))
  })
}
