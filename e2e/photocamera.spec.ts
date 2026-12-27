import { test, expect, type Browser, type Page } from '@playwright/test'
import { joinGame } from './intro.js'

test.use({ launchOptions: {
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']
} })

async function editor(browser: Browser, tv: Page) {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await browser.newPage({ viewport: { width: 360, height: 800 }, baseURL: undefined })
  await joinGame(phone, url!)
  await phone.getByRole('button', { name: '📷 Ta foto' }).click()
  return phone
}

// #82 och beslut #482: fotoknappen behåller den korta synliga texten Ta foto.
test('fotoknappen visar den korta texten 📷 Ta foto', async ({ browser, page: tv }) => {
  const phone = await editor(browser, tv)
  const button = phone.getByRole('button', { name: 'Ta foto' })
  await expect(button).toHaveCount(1)
  await expect(button).toHaveText('📷 Ta foto')
  await phone.close()
})

test('ett foto från kameran går att flytta som en vald bild', async ({ browser, page: tv }) => {
  const phone = await editor(browser, tv)
  await phone.getByRole('button', { name: 'Ta foto' }).click()
  // En stående oval att passa in huvudet i.
  // Det man ser är den ritade bilden, så att den kan zoomas ut (#560).
  const film = phone.locator('.photo-camera')
  await expect(film).toHaveCSS('border-radius', '50%')
  await expect(film).toHaveCSS('object-fit', 'cover')
  const box = (await film.boundingBox())!
  expect(box.width / box.height).toBeCloseTo(3 / 4, 1)
  await phone.getByRole('button', { name: 'Ta bilden' }).click()
  const image = phone.locator('.photo-stage image[href^="data:"]')
  await expect(image).toHaveCount(1)
  // Videon som håller skärmen tänd (#1001) räknas inte, bara kamerans.
  await expect(phone.locator('video:not(.awake)')).toHaveCount(0)
  const before = await image.getAttribute('href')
  await phone.locator('.photo-stage').press('ArrowRight')
  await expect(image).not.toHaveAttribute('href', before!)
  await phone.close()
})

test('egen bild är bara kameran: inget filval, och knappen heter Ta foto', async ({ browser, page: tv }) => {
  const phone = await editor(browser, tv)
  const dialog = phone.getByRole('dialog', { name: 'Egen bild' })
  await expect(dialog.locator('input[type="file"]')).toHaveCount(0)
  await expect(phone.getByLabel('Välj bild')).toHaveCount(0)
  await expect(phone.getByRole('button', { name: '📷 Ta foto' })).toBeVisible()
  await phone.getByRole('button', { name: '📷 Ta foto' }).click()
  await phone.getByRole('button', { name: '📸 Ta bilden' }).click()
  await expect(phone.locator('.photo-stage image[href^="data:"]')).toHaveCount(1)
  await expect(phone.getByLabel('Byt bild')).toHaveCount(0)
  await expect(phone.getByLabel('Välj ny bild')).toHaveCount(0)
  await expect(dialog.locator('input[type="file"]')).toHaveCount(0)
  await phone.close()
})

test('nekas kameran visas ett begripligt meddelande och man kan fortsätta utan egen bild', async ({ browser, page: tv }) => {
  const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await phone.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('Nekad', 'NotAllowedError'))
  })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  await phone.goto(url!)
  // Första steget startar kameran direkt, och den är nekad.
  await expect(phone.getByRole('alert')).toContainText('Kameran')
  await expect(phone.getByRole('alert')).not.toContainText('Välj')
  await phone.getByRole('dialog', { name: 'Egen bild' }).getByRole('button', { name: 'Hoppa över' }).click()
  await expect(phone.getByRole('dialog', { name: 'Egen bild' })).toHaveCount(0)
  await phone.close()
})

test('mus och styrplatta zoomar och vrider bilden', async ({ browser, page: tv }) => {
  const phone = await editor(browser, tv)
  await phone.getByRole('button', { name: '📷 Ta foto' }).click()
  await phone.getByRole('button', { name: '📸 Ta bilden' }).click()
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

// #560: man ska inte behöva stå jättenära skärmen.
const zoomOf = async (phone: Page) => Number(await phone.locator('.photo-camera').getAttribute('data-zoom'))

/** Färgen högt upp och mitt i den tagna bilden, och hudfärgen som fyller utanför kamerabilden. */
const pixels = (phone: Page) => phone.locator('.photo-stage image[href^="data:"]').evaluate(async element => {
  const image = new Image()
  image.src = element.getAttribute('href')!
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(image, 0, 0)
  const skin = (y: number) => {
    const [r, g, b] = ctx.getImageData(image.width / 2, y, 1, 1).data
    return Math.abs(r! - 0xf7) + Math.abs(g! - 0xb9) + Math.abs(b! - 0x81) < 12
  }
  return { top: skin(4), middle: skin(image.height / 2) }
})

async function rolling(browser: Browser, tv: Page) {
  const phone = await editor(browser, tv)
  await phone.getByRole('button', { name: '📷 Ta foto' }).click()
  await expect(phone.getByRole('button', { name: '📸 Ta bilden' })).toBeEnabled()
  return phone
}

test('zooma ut med symbolen och tangentbordet, och samma utsnitt gäller i bilden', async ({ browser, page: tv }) => {
  const phone = await rolling(browser, tv)
  const out = phone.getByRole('button', { name: 'Zooma ut' })
  const filled = await zoomOf(phone)
  expect(filled).toBeGreaterThan(1)
  await out.click()
  expect(await zoomOf(phone)).toBeLessThan(filled)
  await phone.getByRole('button', { name: 'Zooma in' }).click()
  expect(await zoomOf(phone)).toBeCloseTo(filled, 1)
  const stage = phone.getByRole('application', { name: /Kameran/ })
  for (let i = 0; i < 12; i++) await stage.press('-')
  expect(await zoomOf(phone)).toBe(1)
  await phone.getByRole('button', { name: '📸 Ta bilden' }).click()
  // Hela kamerabilden ryms i ovalen: utanför den är det hudfärg högst upp.
  expect(await pixels(phone)).toEqual({ top: true, middle: false })
  await phone.close()
})

test('utan zoom fyller kamerabilden ovalen, och bilden blir likadan', async ({ browser, page: tv }) => {
  const phone = await rolling(browser, tv)
  await phone.getByRole('button', { name: '📸 Ta bilden' }).click()
  expect(await pixels(phone)).toEqual({ top: false, middle: false })
  await phone.close()
})

test('nyp och rullning zoomar kameran utan att sidan zoomar eller rullar', async ({ browser, page: tv }) => {
  const phone = await rolling(browser, tv)
  const stage = phone.getByRole('application', { name: /Kameran/ })
  const filled = await zoomOf(phone)
  await stage.hover()
  await phone.mouse.wheel(0, 300)
  await expect.poll(() => zoomOf(phone)).toBeLessThan(filled)
  const rolled = await zoomOf(phone)
  const box = (await stage.boundingBox())!
  const touch = await phone.context().newCDPSession(phone)
  const fingers = (type: 'touchStart' | 'touchMove' | 'touchEnd', apart: number) => touch.send('Input.dispatchTouchEvent', {
    type,
    touchPoints: type === 'touchEnd' ? [] : [-1, 1].map((side, id) => ({ id, x: box.x + box.width / 2 + side * apart, y: box.y + box.height / 2 }))
  })
  await fingers('touchStart', 20)
  await fingers('touchMove', 30)
  await fingers('touchEnd', 0)
  await expect.poll(() => zoomOf(phone)).toBeGreaterThan(rolled)
  expect(await phone.evaluate(() => [window.visualViewport!.scale, window.scrollY])).toEqual([1, 0])
  await phone.close()
})
