import { test, expect } from '@playwright/test'
import { inPicture } from './scene.js'

test('nissarna turas om i portalen och köar i snön', async ({ browser, page: tv }) => {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.clock.install()
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (let i = 0; i < 2; i++) {
    const phone = await browser.newPage()
    await phone.goto(url!)
    await expect(tv.getByTestId('players')).toHaveText(String(i + 1))
    phones.push(phone)
  }
  const portal = tv.getByRole('figure', { name: 'Tomtelandet' })
  const inside = portal.locator('[data-nisse]')
  const first = await inside.getAttribute('data-nisse')
  // Nissen står i storbild inne i portalens ljus.
  await tv.clock.runFor(2500)
  const nisse = await inPicture(portal.locator('.portal-nisse'))
  expect((nisse.left + nisse.right) / 2).toBeGreaterThan(1000)
  expect((nisse.left + nisse.right) / 2).toBeLessThan(1070)
  expect(nisse.bottom - nisse.top).toBeGreaterThan(280)
  await expect(portal.locator('.portal-nisse')).toHaveCSS('animation-duration', '7s')
  // Kön står i snön mellan skylten och portalen.
  const standing = tv.locator('.roster .elf:not(.in-portal) .elf-portrait')
  await expect.poll(async () => (await inPicture(standing)).right).toBeLessThan(850)
  const queued = await inPicture(standing)
  expect(queued.left).toBeGreaterThan(340)
  expect(queued.right).toBeLessThan(850)
  expect(queued.bottom).toBeGreaterThan(620)
  await tv.clock.runFor(3000)
  await expect(inside).toHaveAttribute('data-nisse', first!)
  await tv.clock.runFor(2000)
  await expect(inside).not.toHaveAttribute('data-nisse', first!)
  expect(await tv.locator('.elf-info strong').nth(1).evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeLessThanOrEqual(21)
  for (const phone of phones) await phone.close()
})

test('spelarens namn står under nissen, stort ovanför det lilla nissenamnet, med pricken vid namnet', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await phone.goto(url!)
  await phone.getByRole('dialog', { name: 'Egen bild' }).getByRole('button', { name: 'Hoppa över' }).click()
  await phone.getByRole('textbox', { name: 'Ditt namn' }).fill('Kim')
  await phone.getByRole('textbox', { name: 'Ditt namn' }).press('Enter')
  const card = tv.locator('.roster .elf').first()
  const real = card.locator('strong')
  const nisse = card.locator('.nisse-line')
  await expect(real).toHaveText('Kim')
  await expect(real.getByRole('img', { name: 'Ansluten' })).toBeVisible()
  await expect(nisse).toHaveText(/nisse$/i)
  const size = (el: Element) => parseFloat(getComputedStyle(el).fontSize)
  expect(await real.evaluate(size)).toBeGreaterThan(await nisse.evaluate(size) * 1.3)
  const top = async (l: typeof real) => (await l.boundingBox())!.y
  expect(await top(real)).toBeLessThan(await top(nisse))
  const figure = (await card.locator('.elf-portrait').boundingBox())!
  const gap = await top(real) - figure.y - figure.height
  expect(gap).toBeGreaterThanOrEqual(0)
  expect(gap).toBeLessThan(20)
  await phone.close()
})

test('nissarna köar i snön: den främsta är störst och få nissar är stora', async ({ browser, page: tv }) => {
  await tv.setViewportSize({ width: 1280, height: 720 })
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (let i = 0; i < 4; i++) {
    const phone = await browser.newPage()
    await phone.goto(url!)
    await expect(tv.getByTestId('players')).toHaveText(String(i + 1))
    phones.push(phone)
  }
  const figure = (n: number) => tv.locator('.roster .elf').nth(n).locator('.elf-portrait svg')
  await expect.poll(async () => (await figure(1).boundingBox())!.height).toBeGreaterThan(150)
  const front = (await figure(1).boundingBox())!
  const behind = (await figure(2).boundingBox())!
  expect(front.height).toBeGreaterThan(behind.height * 1.05)
  expect(front.x).toBeLessThan(behind.x)
  expect(Math.abs(front.y + front.height - behind.y - behind.height)).toBeLessThan(2)
  expect(720 - (front.y + front.height)).toBeGreaterThan(30)
  expect(720 - (front.y + front.height)).toBeLessThan(120)
  // Den som står i portalen står inte samtidigt i kön.
  await expect(tv.locator('.roster .elf').nth(0)).toHaveCSS('opacity', '0')
  for (const phone of phones) await phone.close()
})
