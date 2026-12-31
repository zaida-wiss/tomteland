import { test, expect, type Page } from '@playwright/test'
import { joinGame } from './intro.js'
import { helaSpelet, leaveGame, violations } from './helpers.js'

// #1306 och #1319: att lämna får inte gå av misstag, och den som har lämnat kommer tillbaka med QR-koden.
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

test('ett dubbeltryck på symbolen lämnar inte spelet', async ({ browser, page: tv }) => {
  const phones = [await phonePage(browser), await phonePage(browser)]
  await game(tv, phones)
  const phone = phones[0]!
  // Ett inbyggt ja/nej-fönster går att trycka igenom av misstag: här får inget sådant finnas.
  phone.on('dialog', dialog => void dialog.accept())
  const symbol = phone.getByRole('button', { name: 'Lämna spelet', exact: true })
  const at = (await symbol.boundingBox())!
  const yes = phone.getByRole('button', { name: 'Ja, lämna' })
  for (const size of [{ width: 360, height: 800 }, { width: 320, height: 568 }]) {
    await phone.setViewportSize(size)
    await symbol.dblclick()
    await expect(yes).toBeVisible()
    // Den röda knappen ligger aldrig där symbolen satt, så samma ställe går att trycka på hur många gånger som helst.
    const red = (await yes.boundingBox())!
    const corner = (await symbol.boundingBox())!
    expect(red.y).toBeGreaterThan(corner.y + corner.height)
    for (let i = 0; i < 4; i++) await phone.mouse.click(corner.x + corner.width / 2, corner.y + corner.height / 2)
    await expect(yes).toBeVisible()
    expect(await violations(phone)).toEqual([])
    await phone.getByRole('button', { name: 'Stanna kvar' }).click()
    await expect(phone.getByRole('dialog')).toHaveCount(0)
  }
  expect(at.width).toBeGreaterThanOrEqual(24)
  await expect(phone.getByRole('status').filter({ hasText: 'Du har lämnat spelet' })).toHaveCount(0)
  for (const each of phones) await each.context().close()
})

test('med tangentbordet är det Stanna kvar som väljs om man trycker Enter två gånger', async ({ browser, page: tv }) => {
  const phones = [await phonePage(browser), await phonePage(browser)]
  await game(tv, phones)
  const phone = phones[1]!
  const symbol = phone.getByRole('button', { name: 'Lämna spelet', exact: true })
  await symbol.press('Enter')
  await expect(phone.getByRole('button', { name: 'Stanna kvar' })).toBeFocused()
  await phone.keyboard.press('Enter')
  await expect(phone.getByRole('dialog')).toHaveCount(0)
  await symbol.press('Enter')
  await phone.getByRole('button', { name: 'Ja, lämna' }).press('Enter')
  await expect(phone.getByRole('status')).toContainText('Du har lämnat spelet')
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
