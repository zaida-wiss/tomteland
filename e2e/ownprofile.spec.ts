import { test, expect } from '@playwright/test'

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')

test('spelaren väljer eget namn, slumpar nytt och lägger in egen bild som syns på TV:n', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phone = await browser.newPage({ viewport: { width: 360, height: 800 } })
  await phone.goto(url!)
  const field = phone.getByLabel('Ditt nissenamn')
  const lotted = await field.inputValue()
  expect(lotted).toMatch(/nisse$/i)
  await expect(tv.getByText(lotted)).toBeVisible()

  await field.fill('Pelle')
  await field.press('Enter')
  await expect(tv.getByText('Pelle', { exact: true })).toBeVisible()

  await phone.getByRole('button', { name: 'Slumpa nytt nissenamn' }).click()
  await expect(field).not.toHaveValue('Pelle')
  await expect(field).toHaveValue(/nisse$/i)

  await phone.getByRole('button', { name: /Egen bild/ }).click()
  await phone.getByLabel('Välj bild').setInputFiles({ name: 'ansikte.png', mimeType: 'image/png', buffer: png })
  await phone.getByLabel('Zooma').fill('2')
  await phone.getByRole('button', { name: /Använd/ }).click()
  await expect(tv.locator('.elf-portrait image')).toHaveAttribute('href', /^data:image\/jpeg;base64,/)
  await expect(phone.locator('.elf-portrait image')).toHaveCount(1)

  await phone.getByRole('button', { name: 'Ta bort egen bild' }).click()
  await expect(tv.locator('.elf-portrait image')).toHaveCount(0)
  await phone.close()
})
