import { test, expect, type Browser } from '@playwright/test'
import { violations, expectPlayers } from './helpers.js'
import { jump } from './hopp.js'
import { expectNothingCut } from './inget-kapas.js'
import { expectMobileFit } from './mobileFit.js'
import { joinGame } from './intro.js'

// Reaktionsfoto (#529): en fras, foton med låtsaskameran, och fotona ett i taget på TV:n.
test.use({ launchOptions: {
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']
} })

async function mobile(browser: Browser, url: string) {
  const phone = await (await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true })).newPage()
  // Räknar hur ofta sidan ber om kameran, så att inget frågar innan spelaren har tryckt.
  await phone.addInitScript(() => {
    const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
    const counted = window as unknown as { cameraAsked: number }
    counted.cameraAsked = 0
    navigator.mediaDevices.getUserMedia = options => { counted.cameraAsked++; return real(options) }
  })
  await joinGame(phone, url)
  return phone
}

test('en fras: ta bilder, välj en, och TV:n visar dem ett i taget utan att något sparas', async ({ browser, page: tv }) => {
  test.skip(process.env.TEST_DEV === '1', 'Hoppet finns bara i utvecklingsläget.')
  test.setTimeout(120000)
  await tv.emulateMedia({ reducedMotion: 'reduce' })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = (await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!
  const phones = []
  for (const count of [1, 2, 3]) {
    phones.push(await mobile(browser, url))
    await expectPlayers(tv, count)
  }
  const [first, second, third] = phones
  const asked = (phone: typeof first) => phone.evaluate(() => (window as unknown as { cameraAsked: number }).cameraAsked)
  // Första steget efter QR-koden öppnar kameran för den egna bilden. Det räknas inte här.
  const before = await asked(first)
  await jump(tv, 'reaction')

  const phrase = tv.getByTestId('fras')
  await expect(phrase).toBeVisible()
  await expect(tv.getByRole('timer', { name: 'Nedräkning' })).toBeVisible()
  const start = first.getByRole('button', { name: 'Starta kameran' })
  await expect(start).toBeVisible()
  expect(await asked(first)).toBe(before)
  for (const screen of [tv, first]) expect(await violations(screen)).toEqual([])
  await expectNothingCut(tv, 'TV nedräkning')
  await expectNothingCut(first, 'mobil före kameran')
  await expectMobileFit(first)

  await start.click()
  const shoot = first.getByRole('button', { name: 'Ta bilden' })
  await expect(shoot).toBeEnabled({ timeout: 15000 })
  await expect(tv.getByRole('button', { name: 'Pausa spelet' })).toHaveCount(0)

  // Zoomen: två symboler och tangentbordet, medan kameran är igång.
  const film = first.locator('.reaktion canvas')
  const size = () => film.getAttribute('data-zoom')
  const full = await size()
  await first.getByRole('button', { name: 'Zooma ut' }).click()
  await expect.poll(size).not.toBe(full)
  await first.getByRole('button', { name: 'Zooma in' }).click()
  await expect.poll(size).toBe(full)
  await first.locator('.reaktion-kamera').press('-')
  await expect.poll(size).not.toBe(full)

  // #833: förhandsvisningen är större, så att bilden går att se på mobil.
  const frame = await first.locator('.reaktion-kamera').boundingBox()
  expect(frame!.width).toBeGreaterThanOrEqual(170)

  // Den tagna bilden tar kamerabildens plats. Varje bild blir en miniatyr i en rad under kameran.
  const taken = first.locator('.reaktion-kamera img')
  const pictures = first.getByRole('group', { name: 'Dina bilder' }).getByRole('button')
  await shoot.click()
  await expect(taken).toHaveCount(1)
  await expect(first.locator('.reaktion-kamera canvas')).toHaveCount(0)
  await expect(pictures).toHaveCount(1)
  await expect(pictures.nth(0)).toHaveAttribute('aria-pressed', 'true')
  // Samma ruta före och efter: bilden fyller kamerans plats.
  const spot = await taken.boundingBox()
  const after = await first.locator('.reaktion-kamera').boundingBox()
  expect(spot!.width).toBeCloseTo(after!.width, 0)
  expect(spot!.height).toBeCloseTo(after!.height, 0)
  expect(spot!.x - after!.x).toBeCloseTo(0, 0)
  expect(spot!.y - after!.y).toBeCloseTo(0, 0)
  expect(frame!.width).toBeCloseTo(after!.width, 0)

  // Omtag: kameran visas igen och nästa bild läggs till i raden.
  await first.getByRole('button', { name: 'Ta om bilden' }).click()
  await expect(taken).toHaveCount(0)
  await expect(film).toBeVisible()
  await shoot.click()
  await expect(pictures).toHaveCount(2)
  await expect(pictures.nth(1)).toHaveAttribute('aria-pressed', 'true')
  // Trycker man på en miniatyr visas den stort, och den är den som skickas.
  await pictures.nth(0).click()
  await expect(pictures.nth(0)).toHaveAttribute('aria-pressed', 'true')
  await expect(taken).toHaveAttribute('src', (await pictures.nth(0).locator('img').getAttribute('src'))!)
  expect(await violations(first)).toEqual([])
  await expectNothingCut(first, 'mobil kameran')
  await expectMobileFit(first)
  await first.getByRole('button', { name: 'Skicka', exact: true }).click()
  await expect(first.getByText('Din bild är skickad')).toBeVisible()
  await expect(first.locator('.reaktion video, .reaktion img')).toHaveCount(0)

  // Den andra tar en bild men trycker aldrig på Skicka. Den tredje gör ingenting.
  await second.getByRole('button', { name: 'Starta kameran' }).click()
  await second.getByRole('button', { name: 'Ta bilden' }).click()

  const photo = tv.getByRole('img', { name: /reaktion/ })
  await expect(photo).toHaveCount(1, { timeout: 45000 })
  await expect(second.locator('.reaktion video, .reaktion img')).toHaveCount(0)
  await expect(third.locator('.reaktion video')).toHaveCount(0)
  const one = await photo.getAttribute('alt')
  expect(await violations(tv)).toEqual([])
  await expectNothingCut(tv, 'TV foto')
  await expect.poll(() => photo.getAttribute('alt'), { timeout: 4000 }).not.toBe(one)
  await expect(tv.getByText('Klart!')).toBeVisible({ timeout: 6000 })
  await expect(tv.locator('img[src^="data:"]')).toHaveCount(0)
  await expect(tv.getByRole('button', { name: 'Hoppa över väntetiden' })).toBeVisible()
  for (const screen of [tv, first, second]) {
    expect(await screen.evaluate(() => Object.values(localStorage).join() + Object.values(sessionStorage).join())).not.toContain('data:image/jpeg')
  }
  for (const phone of phones) await phone.close()
})
