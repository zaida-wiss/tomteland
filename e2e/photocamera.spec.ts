import { test, expect, type Browser, type Page } from '@playwright/test'
import { skipJoinSteps } from './intro.js'

test.use({ launchOptions: {
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']
} })

async function editor(browser: Browser, tv: Page) {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await browser.newPage({ viewport: { width: 360, height: 800 }, baseURL: undefined })
  await phone.goto(url!)
  await skipJoinSteps(phone)
  await phone.getByRole('button', { name: /Egen bild/ }).click()
  return phone
}

// #82: synlig text är kort. Fotoknappen är en symbol med tillgängligt namn, inte en textetikett.
test('fotoknappen är en kort symbol med tillgängligt namn Ta foto', async ({ browser, page: tv }) => {
  const phone = await editor(browser, tv)
  const button = phone.getByRole('button', { name: 'Ta foto' })
  await expect(button).toHaveCount(1)
  await expect(button).toHaveText('📷')
  await phone.close()
})

test('ett foto från kameran går att flytta som en vald bild', async ({ browser, page: tv }) => {
  const phone = await editor(browser, tv)
  await phone.getByRole('button', { name: 'Ta foto' }).click()
  // En stående oval att passa in huvudet i.
  const film = phone.locator('video')
  await expect(film).toHaveCSS('border-radius', '50%')
  await expect(film).toHaveCSS('object-fit', 'cover')
  const box = (await film.boundingBox())!
  expect(box.width / box.height).toBeCloseTo(3 / 4, 1)
  await phone.getByRole('button', { name: 'Ta bilden' }).click()
  const image = phone.locator('.photo-stage image[href^="data:"]')
  await expect(image).toHaveCount(1)
  await expect(phone.locator('video')).toHaveCount(0)
  const before = await image.getAttribute('href')
  await phone.locator('.photo-stage').press('ArrowRight')
  await expect(image).not.toHaveAttribute('href', before!)
  await phone.close()
})

test('mus och styrplatta zoomar och vrider bilden', async ({ browser, page: tv }) => {
  const phone = await editor(browser, tv)
  const pattern = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="100" height="100" fill="red"/><circle cx="140" cy="60" r="30" fill="blue"/><rect y="150" width="200" height="20"/></svg>')
  await phone.getByLabel('Välj bild').setInputFiles({ name: 'ansikte.svg', mimeType: 'image/svg+xml', buffer: pattern })
  const image = phone.locator('.photo-stage image[href^="data:"]')
  await expect(image).toHaveCount(1)
  const stage = phone.locator('.photo-stage')
  await stage.hover()

  // Skift + rull vrider, lika mycket som tangenten R.
  const straight = await image.getAttribute('href')
  await phone.keyboard.down('Shift')
  await phone.mouse.wheel(0, 100)
  await phone.keyboard.up('Shift')
  await expect(image).not.toHaveAttribute('href', straight!)
  await stage.press('Shift+R')
  await expect(image).toHaveAttribute('href', straight!)

  // Rullhjulet zoomar, och sidan rullar inte med.
  await stage.hover()
  await phone.mouse.wheel(0, -300)
  await expect(image).not.toHaveAttribute('href', straight!)

  // Nypning på styrplattan kommer till webbläsaren som Ctrl + rull.
  const zoomedIn = await image.getAttribute('href')
  await phone.keyboard.down('Control')
  await phone.mouse.wheel(0, -20)
  await phone.keyboard.up('Control')
  await expect(image).not.toHaveAttribute('href', zoomedIn!)
  await phone.close()
})
