import { test, expect } from '@playwright/test'

// #14 – hela sällskapet ser kallelsen och majoriteten måste välja att gå vidare.
test('två redo av tre behöver två aktiva röster för att starta ändå', async ({ browser, page: tv }) => {
  await tv.goto('/')
  await tv.getByRole('button', { name: 'Starta spel', exact: true }).click()
  const url = await tv.getByRole('link', { name: 'Gå med' }).getAttribute('href')
  const phones = []
  for (let i = 1; i <= 3; i++) {
    const phone = await browser.newPage({ viewport: { width: 360, height: 740 } })
    await phone.goto(url!)
    await expect(tv.getByTestId('players')).toHaveText(String(i))
    phones.push(phone)
  }
  await tv.getByRole('button', { name: 'Starta spelet' }).click()
  for (const phone of phones) await phone.getByRole('button', { name: 'Klar' }).click()
  await phones[0].getByRole('button', { name: 'Nästa' }).click()
  await expect(tv.getByText('Snart minispel', { exact: true })).toBeVisible()
  for (const phone of phones.slice(0, 2)) await phone.getByRole('button', { name: 'Redo', exact: true }).click()
  await expect(tv.getByText('Väntar på Nisse 3', { exact: true })).toBeVisible()
  await phones[0].getByRole('button', { name: 'Starta ändå' }).click()
  await expect(tv.getByText('1 av 2 röster för att starta ändå')).toBeVisible()
  await phones[1].getByRole('button', { name: 'Starta ändå' }).click()
  await expect(tv.getByText('Snart minispel')).toHaveCount(0)
  await expect(tv.getByTestId('phase')).toHaveText('Runda 1')
  await Promise.all(phones.map(phone => phone.close()))
})
