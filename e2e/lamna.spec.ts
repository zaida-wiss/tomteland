import { test, expect, type Page } from '@playwright/test'
import { joinGame } from './intro.js'
import { helaSpelet, leaveGame, violations } from './helpers.js'

// #1306: att lämna får inte gå av misstag, och den som har lämnat kommer tillbaka med QR-koden.
async function game(tv: Page, phones: Page[]) {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = (await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href'))!
  for (const phone of phones) await joinGame(phone, url)
  await helaSpelet(tv)
  return url
}

const phonePage = async (browser: import('@playwright/test').Browser) =>
  (await browser.newContext({ viewport: { width: 360, height: 800 }, hasTouch: true })).newPage()

test('vare sig klick överallt eller dubbeltryck lämnar spelet', async ({ browser, page: tv }) => {
  const phones = [await phonePage(browser), await phonePage(browser)]
  await game(tv, phones)
  const phone = phones[0]!
  // Ett inbyggt ja/nej-fönster går att trycka igenom av misstag: här får inget sådant finnas.
  phone.on('dialog', dialog => void dialog.accept())
  const symbol = phone.getByRole('button', { name: 'Lämna spelet', exact: true })
  await symbol.dblclick()
  const hold = phone.getByRole('button', { name: 'Håll in för att lämna' })
  await expect(hold).toBeVisible()
  expect(await violations(phone)).toEqual([])
  await hold.click()
  await hold.dblclick()
  await hold.click({ clickCount: 10, delay: 50 })
  await hold.press('Enter')
  await hold.press('Space')
  // Ett tryck som släpps före två sekunder gör ingenting, inte heller flera i rad.
  for (let i = 0; i < 3; i++) await hold.click({ delay: 900 })
  await phone.waitForTimeout(2500)
  await expect(hold).toBeVisible()
  await phone.getByRole('button', { name: 'Stanna kvar' }).click()
  await expect(phone.getByRole('dialog')).toHaveCount(0)
  await expect(symbol).toBeVisible()
  await expect(phone.getByRole('status').filter({ hasText: 'Du har lämnat spelet' })).toHaveCount(0)
  for (const each of phones) await each.context().close()
})

test('med tangentbordet lämnar man genom att hålla in', async ({ browser, page: tv }) => {
  const phones = [await phonePage(browser), await phonePage(browser)]
  await game(tv, phones)
  const phone = phones[1]!
  await phone.getByRole('button', { name: 'Lämna spelet', exact: true }).press('Enter')
  await expect(phone.getByRole('button', { name: 'Stanna kvar' })).toBeFocused()
  await phone.getByRole('button', { name: 'Håll in för att lämna' }).focus()
  await phone.keyboard.down('Enter')
  await expect(phone.getByRole('status')).toContainText('Du har lämnat spelet')
  await phone.keyboard.up('Enter')
  for (const each of phones) await each.context().close()
})

test('QR-koden tar tillbaka spelaren med samma nisse, namn och anteckningar medan spelet fortsätter', async ({ browser, page: tv }) => {
  const phones = [await phonePage(browser), await phonePage(browser)]
  const url = await game(tv, phones)
  const phone = phones[1]!
  const room = () => phone.evaluate(() => Object.keys(localStorage).sort())
  await phone.evaluate(() => localStorage.setItem('tomteland:spelbok:anteckning', 'min ledtråd'))
  const before = await room()
  const own = await phone.locator('.panel .elf-info').first().innerText()

  await leaveGame(phone)
  await expect(phone.getByRole('status')).toContainText('Skanna koden på TV:n för att komma tillbaka')
  expect(await room()).toEqual(expect.arrayContaining(before))
  await expect(tv.locator('.player-bar .ring.on')).toHaveCount(1)

  // Att skanna QR-koden öppnar samma adress.
  await phone.goto(url)
  await expect(phone.getByRole('button', { name: 'Lämna spelet', exact: true })).toBeVisible()
  await expect(tv.locator('.player-bar .ring.on')).toHaveCount(2)
  await expect.poll(() => phone.locator('.panel .elf-info').first().innerText()).toBe(own)
  expect(await phone.evaluate(() => localStorage.getItem('tomteland:spelbok:anteckning'))).toBe('min ledtråd')
  for (const each of phones) await each.context().close()
})
