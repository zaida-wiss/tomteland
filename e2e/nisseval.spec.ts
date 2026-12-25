import { test, expect, type Locator, type Page } from '@playwright/test'
import { joinGame } from './intro.js'

async function swipe(phone: Page, target: Locator, dx: number) {
  const box = (await target.boundingBox())!
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await phone.mouse.move(x, y)
  await phone.mouse.down()
  await phone.mouse.move(x + dx, y, { steps: 5 })
  await phone.mouse.up()
}

test('spelaren sveper eller trycker på pilarna för att välja figur och namn', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await browser.newPage({ viewport: { width: 360, height: 780 } })
  await joinGame(phone, url!)
  const own = phone.getByRole('region', { name: 'Din nisse' })
  const figure = own.locator('.elf-portrait svg')
  const name = own.locator('.name-text.nisse-name')
  const id = () => figure.getAttribute('data-nisse')
  const first = (await id())!
  const firstName = await name.innerText()

  await swipe(phone, own.locator('.elf-portrait'), -120)
  await expect.poll(id).not.toBe(first)
  await expect(name).toHaveText(firstName)
  await own.getByRole('button', { name: 'Föregående nissefigur' }).click()
  await expect.poll(id).toBe(first)

  await swipe(phone, name, -90)
  await expect(name).not.toHaveText(firstName)
  // Svepet på namnet öppnar inte skrivfältet, och figuren står kvar.
  await expect(own.getByRole('textbox')).toHaveCount(0)
  expect(await id()).toBe(first)
  await own.getByRole('button', { name: 'Föregående nissenamn' }).click()
  await expect(name).toHaveText(firstName)

  // Ett vanligt tryck på namnet går fortfarande att skriva i.
  await name.click()
  await expect(own.getByRole('textbox', { name: 'Ditt nissenamn' })).toBeVisible()
  expect(await phone.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  await phone.close()
})
