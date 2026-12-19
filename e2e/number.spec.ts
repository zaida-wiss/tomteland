import { test, expect } from '@playwright/test'

// #26 – den synliga inbjudan och mobilens formulär, inklusive rättning och omladdning.
test('gå med via spelnummer från TV:n', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const number = tv.getByTestId('number')
  await expect(number).toBeVisible()
  const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await phone.goto('/')
  const field = phone.getByLabel('Spelnummer')
  const submit = phone.getByRole('button', { name: 'Gå med' })
  await field.fill('fel')
  await submit.click()
  await expect(phone.getByRole('alert')).toBeVisible()
  await field.fill((await number.innerText()).toLowerCase())
  await submit.click()
  await expect(tv.getByTestId('players')).toHaveText('1')
  const secret = await phone.getByTestId('private').innerText()
  await phone.reload()
  await expect(phone.getByTestId('private')).toHaveText(secret)
  await phone.close()
})

test('två öppna flikar på mobilen använder samma plats vid anslutning med spelnummer', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const number = await tv.getByTestId('number').innerText()
  const context = await browser.newContext()
  const first = await context.newPage()
  const second = await context.newPage()
  for (const tab of [first, second]) {
    await tab.goto('/join')
    await tab.getByLabel('Spelnummer').fill(number)
  }
  await first.getByRole('button', { name: 'Gå med' }).click()
  const secret = await first.getByTestId('private').innerText()
  await second.getByRole('button', { name: 'Gå med' }).click()
  await expect(second.getByTestId('private')).toHaveText(secret)
  await expect(tv.getByTestId('players')).toHaveText('1')
  await context.close()
})

test('startsidan skapar bara rum på begäran och varje nytt spel får eget nummer', async ({ page }) => {
  await page.goto('/')
  const start = page.getByRole('button', { name: 'Starta spel', exact: true })
  await expect(start).toBeVisible()
  await expect(page.getByLabel('Spelnummer')).toBeVisible()
  const number = page.getByTestId('number')
  await expect(number).toHaveCount(0)
  await start.click()
  const first = await number.innerText()
  await page.reload()
  await expect(number).toHaveText(first)
  await page.goto('/')
  await page.getByRole('link', { name: 'Fortsätt spelet' }).click()
  await expect(number).toHaveText(first)
  await page.goto('/')
  await start.click()
  await expect(number).toBeVisible()
  expect(await number.innerText()).not.toBe(first)
})

test('en TV med giltig identitet från tiden före spelvalet kan fortsätta', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.setItem('tomteland:tv', JSON.stringify({
    token: crypto.randomUUID().replaceAll('-', '') + '1234', until: Date.now() + 60000
  })))
  await page.reload()
  const resume = page.getByRole('link', { name: 'Fortsätt spelet' })
  await expect(resume).toBeVisible()
  await resume.click()
  await expect(page.getByTestId('number')).toBeVisible()
})
