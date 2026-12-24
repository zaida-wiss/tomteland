import { test, expect, type Page } from '@playwright/test'
import { violations } from './helpers.js'
import { joinGame } from './intro.js'
import { jump } from './hopp.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'

// Rita-gissa i lag (#505): TV:n visar lagen före start, varje mobil sitt lag, och turen går till nästa lag.
test('fyra spelare delas i två lag, och nästa lag får rita efter en tur', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  test.setTimeout(120000)
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones: Page[] = []
  for (const count of [1, 2, 3, 4]) {
    const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
    await joinGame(phone, url!)
    await expect(tv.getByTestId('players')).toHaveText(String(count))
    phones.push(phone)
  }
  await jump(tv, 'drawing')

  await expect(tv.locator('.drawing-teams li')).toHaveCount(2)
  await expect(tv.getByText(/ritar för ▲ Lag 1/)).toBeVisible()
  for (const phone of phones) await expect(phone.getByText(/Du är med i [▲●] Lag [12]/)).toBeVisible()
  const drawing = async () => {
    for (const phone of phones) if (await phone.getByRole('button', { name: 'Jag är redo', exact: true }).isVisible()) return phone
    throw new Error('ingen ritare')
  }
  const drawer = await drawing()
  for (const screen of [tv, drawer]) {
    expect(await violations(screen)).toEqual([])
    await expectNothingCut(screen, 'lagen före start')
  }
  await expectMobileFit(drawer)
  await tv.setViewportSize({ width: 1280, height: 720 })
  await expect.poll(() => tv.locator('.drawing-teams').evaluate(el => Math.ceil(el.getBoundingClientRect().bottom) - innerHeight)).toBeLessThanOrEqual(0)

  // Turen går ut av sig själv när ritaren lämnar, och efter en stund står lag 2 på tur.
  await drawer.getByRole('button', { name: 'Jag är redo', exact: true }).click()
  await expect(drawer.getByTestId('drawing-word')).toBeVisible()
  drawer.once('dialog', dialog => void dialog.accept())
  await drawer.getByRole('button', { name: 'Lämna spelet' }).click()
  await expect(tv.getByText(/ritar för ● Lag 2/)).toBeVisible({ timeout: 25000 })
  for (const phone of phones) await phone.close()
})
