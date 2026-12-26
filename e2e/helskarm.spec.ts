import { test, expect, type Browser, type Page } from '@playwright/test'
import { expectPlayers } from './helpers.js'
import { jump } from './hopp.js'
import { joinGame } from './intro.js'

// #834: minispelets yta fyller skärmen mellan navbarna, utan modal. Höjdkedjan (main, section, .panel)
// måste vara bestämd, annars kollapsar ytan till innehållets höjd (den tidigare försöket gav ~236 px).
test.use({ launchOptions: {
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']
} })

async function phone(browser: Browser, url: string, viewport: { width: number, height: number }) {
  const page = await (await browser.newContext({ viewport, isMobile: true })).newPage()
  await joinGame(page, url)
  return page
}

// Ytans höjd i px. Navbarna får ta högst 120 px, så ytan ska vara minst skärmen minus 120.
function ramHeight(page: Page) {
  return page.evaluate(() => Math.round(document.querySelector<HTMLElement>('.minispel-ram')?.getBoundingClientRect().height ?? 0))
}

async function startReaction(browser: Browser, tv: Page, viewport: { width: number, height: number }) {
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = (await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!
  const first = await phone(browser, url, viewport)
  await expectPlayers(tv, 1)
  const others = [await phone(browser, url, viewport), await phone(browser, url, viewport)]
  await expectPlayers(tv, 3)
  await jump(tv, 'reaction', [first, ...others])
  return first
}

for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }]) {
  test(`Minispelets yta fyller skärmen mellan navbarna på mobilen ${viewport.width}x${viewport.height}`, async ({ browser, page: tv }) => {
    test.setTimeout(120000)
    const first = await startReaction(browser, tv, viewport)
    await expect(first.getByRole('button', { name: 'Starta kameran' })).toBeVisible()
    expect(await ramHeight(first)).toBeGreaterThanOrEqual(viewport.height - 120)
  })
}

test('Minispelets yta fyller skärmen mellan navbarna på TV:n 1920x1080', async ({ browser, page: tv }) => {
  test.setTimeout(120000)
  await tv.setViewportSize({ width: 1920, height: 1080 })
  await startReaction(browser, tv, { width: 390, height: 844 })
  await expect(tv.getByTestId('fras')).toBeVisible()
  // TV:n: spelarlistan tar 224 px överst, berättarrutan 18 % av höjden nederst (#582), och sektionen har egen padding (högst 56 px per sida).
  expect(await ramHeight(tv)).toBeGreaterThanOrEqual(1080 - 224 - Math.round(1080 * 0.18) - 2 * 56)
})

// Väntevyn: en liten text på bakgrunden, ingen ruta och ingen knapp med tydlig kant.
test('Den som har skickat sitt foto ser en liten väntetext på bakgrunden', async ({ browser, page: tv }) => {
  test.setTimeout(120000)
  const viewport = { width: 390, height: 844 }
  const first = await startReaction(browser, tv, viewport)
  await first.getByRole('button', { name: 'Starta kameran' }).click()
  await first.getByRole('button', { name: 'Ta bilden' }).click()
  await first.getByRole('button', { name: 'Skicka', exact: true }).click()
  const vy = first.locator('.vantevy')
  await expect(vy).toContainText('Din bild är skickad')
  await expect(vy).toContainText('Väntar på de andra')
  const box = (await vy.boundingBox())!
  expect(box.height).toBeLessThanOrEqual(viewport.height * 0.15)
  expect(parseFloat(await vy.evaluate(el => getComputedStyle(el).fontSize))).toBeLessThanOrEqual(17)
  expect(await first.locator('.minispel-ram').evaluate(el => getComputedStyle(el, '::before').display)).toBe('none')
  await expect(first.locator('.minispel-ram .nasta')).toHaveCount(0)
})
