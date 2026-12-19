import { test, expect } from '@playwright/test'

// #26 – den synliga inbjudan och mobilens formulär, inklusive rättning och omladdning.
test('gå med via spelnummer från TV:n', async ({ browser, page: tv }) => {
  await tv.goto('/')
  const number = tv.getByTestId('number')
  await expect(number).toBeVisible()
  const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await phone.goto('/join')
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
